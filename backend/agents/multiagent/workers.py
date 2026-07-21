"""Week 5 Day 2: the two worker agents, each with a narrow tool set.

Worker A (Reporter) can only call list_students and
get_attendance_summary - it has no way to mark attendance or compute
at-risk students. Worker B (Risk Analyser) can only call
get_at_risk_students. Neither worker sees the other's tools, and
neither sees the full skill set the Week 4 agent has.

That narrowness is the actual point of a worker, not an implementation
detail: a worker with two tools can only go wrong in two ways, and its
own trace lines only ever contain calls to those two tools - a much
smaller thing to reason about (and debug) than one agent with every
tool CampusHub exposes.

Each worker's job ends with returning a JSON string matching a schema
in schemas.py. The supervisor never sees a worker's internal tool-use
loop - only the final, Pydantic-validated result.
"""

import json
import time

import anthropic
import httpx
from django.conf import settings

from agents.multiagent.schemas import AtRiskReport, WeeklyAttendanceReport
from agents.multiagent.tracing import trace_call
from agents.skills import (
    SkillError,
    get_at_risk_students,
    get_attendance_summary,
    list_students,
)

MODEL = "claude-sonnet-5"
MAX_TOOL_ROUNDS = 8

# --- Worker A: Reporter ------------------------------------------------

REPORTER_TOOL_SCHEMAS = [
    {
        "name": "list_students",
        "description": "List every student's roll number, name, and department.",
        "input_schema": {"type": "object", "properties": {}},
    },
    {
        "name": "get_attendance_summary",
        "description": (
            "Get Present/Absent/Late counts for one student by roll "
            "number (case-sensitive)."
        ),
        "input_schema": {
            "type": "object",
            "properties": {"student_id": {"type": "string"}},
            "required": ["student_id"],
        },
    },
]
REPORTER_FUNCTIONS = {
    "list_students": list_students,
    "get_attendance_summary": get_attendance_summary,
}

REPORTER_SYSTEM_PROMPT = (
    "You are the Reporter worker in a CampusHub multi-agent system. "
    "Your only job is to produce this week's attendance report. Call "
    "list_students to see every student, then get_attendance_summary "
    "for each one. Once you have every student's numbers, respond with "
    "ONLY a single JSON object (no other text, no markdown fences) "
    "matching exactly this shape: "
    '{"students": [{"student_id": str, "name": str, "present": int, '
    '"absent": int, "late": int}], "total_present": int, '
    '"total_absent": int, "total_late": int, "summary": str}'
)


def run_reporter_worker(access_token: str) -> WeeklyAttendanceReport:
    raw = _run_scoped_agent(
        agent_name="worker-reporter",
        system_prompt=REPORTER_SYSTEM_PROMPT,
        user_message="Generate this week's attendance report for every student.",
        tool_schemas=REPORTER_TOOL_SCHEMAS,
        tool_functions=REPORTER_FUNCTIONS,
        access_token=access_token,
    )
    return WeeklyAttendanceReport.model_validate_json(raw)


# --- Worker B: Risk Analyser --------------------------------------------

RISK_TOOL_SCHEMAS = [
    {
        "name": "get_at_risk_students",
        "description": (
            "Find every student whose attendance percentage is below a threshold."
        ),
        "input_schema": {
            "type": "object",
            "properties": {"threshold": {"type": "number"}},
            "required": ["threshold"],
        },
    },
]
RISK_FUNCTIONS = {"get_at_risk_students": get_at_risk_students}

RISK_SYSTEM_PROMPT = (
    "You are the Risk Analyser worker in a CampusHub multi-agent "
    "system. Your only job is to flag at-risk students and recommend "
    "one concrete action for each. Call get_at_risk_students with the "
    "given threshold, then respond with ONLY a single JSON object (no "
    "other text, no markdown fences) matching exactly this shape: "
    '{"threshold": number, "flagged": [{"student_id": str, "name": '
    'str, "attendance_percentage": number, "recommendation": str}], '
    '"summary": str}'
)


def run_risk_analyser_worker(
    access_token: str, threshold: float = 75.0
) -> AtRiskReport:
    raw = _run_scoped_agent(
        agent_name="worker-risk-analyser",
        system_prompt=RISK_SYSTEM_PROMPT,
        user_message=(
            f"Flag students below {threshold}% attendance and "
            "recommend an action for each."
        ),
        tool_schemas=RISK_TOOL_SCHEMAS,
        tool_functions=RISK_FUNCTIONS,
        access_token=access_token,
    )
    return AtRiskReport.model_validate_json(raw)


# --- Shared scoped tool-use loop ----------------------------------------


def _run_scoped_agent(
    *,
    agent_name,
    system_prompt,
    user_message,
    tool_schemas,
    tool_functions,
    access_token,
) -> str:
    """Same tool-use loop shape as ask_agent.py's _converse, just
    parameterised per worker instead of hardcoded to the full skill
    set - this is what makes a worker's tool set "narrow": it only ever
    sees the schemas its caller decided to hand it, nothing else."""
    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    messages = [{"role": "user", "content": user_message}]

    for _ in range(MAX_TOOL_ROUNDS):
        response = client.messages.create(
            model=MODEL,
            max_tokens=1024,
            system=system_prompt,
            tools=tool_schemas,
            messages=messages,
        )

        if response.stop_reason != "tool_use":
            return "".join(
                block.text for block in response.content if block.type == "text"
            )

        messages.append({"role": "assistant", "content": response.content})
        tool_results = [
            _run_worker_tool(agent_name, block, tool_functions, access_token)
            for block in response.content
            if block.type == "tool_use"
        ]
        messages.append({"role": "user", "content": tool_results})

    raise RuntimeError(f"{agent_name} didn't finish within {MAX_TOOL_ROUNDS} rounds.")


def _run_worker_tool(
    agent_name: str, block, tool_functions: dict, access_token: str
) -> dict:
    tool_func = tool_functions.get(block.name)
    start = time.monotonic()

    if tool_func is None:
        latency_ms = (time.monotonic() - start) * 1000
        trace_call(
            agent_name, block.name, block.input, "unknown tool", latency_ms, "ERROR"
        )
        return {
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": f"Unknown tool: {block.name}",
            "is_error": True,
        }

    try:
        result = tool_func(access_token, **block.input)
    except (SkillError, httpx.HTTPStatusError) as error:
        latency_ms = (time.monotonic() - start) * 1000
        trace_call(agent_name, block.name, block.input, str(error), latency_ms, "ERROR")
        return {
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": str(error),
            "is_error": True,
        }

    latency_ms = (time.monotonic() - start) * 1000
    trace_call(agent_name, block.name, block.input, result, latency_ms, "OK")
    return {
        "type": "tool_result",
        "tool_use_id": block.id,
        "content": json.dumps(result),
    }
