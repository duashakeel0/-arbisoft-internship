"""Week 5 Day 2: the supervisor agent.

The supervisor never touches CampusHub's API directly - its only two
tools are "run the Reporter worker" and "run the Risk Analyser
worker". Given a natural-language goal, it decides which worker(s) the
goal actually needs (not both automatically - a goal that only asks
for a report shouldn't trigger a risk analysis nobody asked for), and
synthesises their already-validated structured results into one answer.
"""

import time

import anthropic
from django.conf import settings
from pydantic import ValidationError

from agents.multiagent.tracing import trace_call
from agents.multiagent.workers import run_reporter_worker, run_risk_analyser_worker

MODEL = "claude-sonnet-5"
MAX_TOOL_ROUNDS = 5

SUPERVISOR_TOOL_SCHEMAS = [
    {
        "name": "run_reporter_worker",
        "description": (
            "Delegate to the Reporter worker, which produces this "
            "week's attendance report - Present/Absent/Late counts for "
            "every student. Use this when the goal needs an attendance "
            "summary."
        ),
        "input_schema": {"type": "object", "properties": {}},
    },
    {
        "name": "run_risk_analyser_worker",
        "description": (
            "Delegate to the Risk Analyser worker, which flags "
            "students below an attendance threshold with a "
            "recommendation for each. Use this when the goal needs "
            "at-risk students identified."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "threshold": {
                    "type": "number",
                    "description": (
                        "Attendance percentage cutoff, 0-100. Defaults "
                        "to 75 if not mentioned in the goal."
                    ),
                },
            },
        },
    },
]

SUPERVISOR_SYSTEM_PROMPT = (
    "You are the supervisor of a CampusHub multi-agent system. You "
    "have no direct access to student or attendance data - you can "
    "only delegate to two specialised workers: run_reporter_worker "
    "(weekly attendance report) and run_risk_analyser_worker (at-risk "
    "students). Call whichever worker(s) the goal actually needs, not "
    "both automatically, then combine their results into one clear, "
    "well-organised final answer for the user."
)


def run_supervisor(goal: str, access_token: str) -> str:
    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    messages = [{"role": "user", "content": goal}]

    for _ in range(MAX_TOOL_ROUNDS):
        response = client.messages.create(
            model=MODEL,
            max_tokens=1500,
            system=SUPERVISOR_SYSTEM_PROMPT,
            tools=SUPERVISOR_TOOL_SCHEMAS,
            messages=messages,
        )

        if response.stop_reason != "tool_use":
            return "".join(
                block.text for block in response.content if block.type == "text"
            )

        messages.append({"role": "assistant", "content": response.content})
        tool_results = [
            _dispatch_worker(block, access_token)
            for block in response.content
            if block.type == "tool_use"
        ]
        messages.append({"role": "user", "content": tool_results})

    raise RuntimeError(f"Supervisor didn't finish within {MAX_TOOL_ROUNDS} rounds.")


def _dispatch_worker(block, access_token: str) -> dict:
    """Runs one worker and returns its structured, validated result to
    the supervisor as a tool_result - or, if the worker's own output
    failed Pydantic validation, a real error instead of bad data."""
    start = time.monotonic()

    try:
        if block.name == "run_reporter_worker":
            report = run_reporter_worker(access_token)
            content = report.model_dump_json()
        elif block.name == "run_risk_analyser_worker":
            threshold = block.input.get("threshold", 75.0)
            report = run_risk_analyser_worker(access_token, threshold=threshold)
            content = report.model_dump_json()
        else:
            latency_ms = (time.monotonic() - start) * 1000
            trace_call(
                "supervisor",
                block.name,
                block.input,
                "unknown worker",
                latency_ms,
                "ERROR",
            )
            return {
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": f"Unknown worker: {block.name}",
                "is_error": True,
            }
    except ValidationError as error:
        latency_ms = (time.monotonic() - start) * 1000
        trace_call(
            "supervisor",
            block.name,
            block.input,
            f"validation failed: {error}",
            latency_ms,
            "ERROR",
        )
        return {
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": f"{block.name} returned data that failed validation: {error}",
            "is_error": True,
        }
    except Exception as error:
        latency_ms = (time.monotonic() - start) * 1000
        trace_call(
            "supervisor", block.name, block.input, str(error), latency_ms, "ERROR"
        )
        return {
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": str(error),
            "is_error": True,
        }

    latency_ms = (time.monotonic() - start) * 1000
    trace_call("supervisor", block.name, block.input, content, latency_ms, "OK")
    return {"type": "tool_result", "tool_use_id": block.id, "content": content}
