"""CampusHub MCP server - Week 5 Day 1.

Exposes the real CampusHub backend (the same Django REST API the React
frontend and the Week 4 agent already talk to) as an MCP server, so any
MCP client - Claude Code, Cursor, the MCP Inspector - can read student
and attendance data and call real actions without any client-specific
integration code. That's what MCP actually buys you: one protocol
instead of one bespoke integration per client.

Every resource and tool here calls the exact same functions in
agents/skills.py that the Week 4 agent uses - no duplicated HTTP logic,
no mocked data, and mark_attendance goes through the same excessive-
absence pre-hook and the same agent_audit.log post-hook from Week 4
Day 4. One safety layer and one audit trail, regardless of whether the
Week 4 CLI agent or an MCP client is the one calling.

Run directly for local testing:
    python -m mcp_server.campushub_server
Or point an MCP client at this file (see ../../.mcp.json).
"""

import os
import sys
from collections.abc import Callable
from pathlib import Path

# Standalone process, not a Django management command - it has to
# bootstrap Django itself before anything in agents/ can be imported.
# django.setup() only loads settings + the app registry; it never
# touches the database, since every skill in agents/skills.py talks to
# the real backend over HTTP, not the ORM.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
import django  # noqa: E402

django.setup()  # noqa: E402

import httpx  # noqa: E402
from mcp.server.fastmcp import FastMCP  # noqa: E402
from mcp.server.fastmcp.exceptions import ResourceError, ToolError  # noqa: E402

from agents import skills as campushub  # noqa: E402
from agents.hooks import PreHookBlocked, log_tool_call, run_pre_hooks  # noqa: E402
from mcp_server.auth import get_access_token, invalidate_token  # noqa: E402

TRIGGERED_BY = "mcp-client"

mcp = FastMCP(
    "campushub",
    instructions=(
        "Tools and resources for CampusHub, a university attendance "
        "system. Every value returned is real, live data from the "
        "running Django backend - nothing here is mocked."
    ),
)


def _call_skill(skill_func: Callable, **kwargs):
    """Calls a skills.py function with a fresh-enough access token,
    retrying exactly once if the cached token turned out to be expired
    (401). ask_agent.py doesn't need this - it logs in once and exits
    within seconds - but an MCP server is a long-running process that
    can easily outlive a 30-minute access token."""
    access_token = get_access_token()
    try:
        return skill_func(access_token, **kwargs)
    except httpx.HTTPStatusError as error:
        if error.response.status_code != 401:
            raise
        invalidate_token()
        return skill_func(get_access_token(), **kwargs)


@mcp.resource("students://list")
def list_students() -> str:
    """All students currently enrolled, with their roll number, name,
    and department."""
    try:
        result = _call_skill(campushub.list_students)
    except Exception as error:
        raise ResourceError(f"Could not list students: {error}") from error

    if not result["students"]:
        return "No students in the system yet."
    lines = [
        f"{s['student_id']} - {s['name']} ({s['department']})"
        for s in result["students"]
    ]
    return f"{result['count']} student(s):\n" + "\n".join(lines)


@mcp.resource("attendance://summary/{student_id}")
def attendance_summary(student_id: str) -> str:
    """Present/Absent/Late counts for one student, identified by their
    roll number (case-sensitive), e.g. attendance://summary/S101."""
    try:
        summary = _call_skill(
            campushub.get_attendance_summary, student_id=student_id
        )
    except campushub.SkillError as error:
        raise ResourceError(str(error)) from error
    except Exception as error:
        raise ResourceError(
            f"Could not get attendance summary for '{student_id}': {error}"
        ) from error

    return (
        f"{summary['name']} ({summary['student_id']}): "
        f"{summary['total_records']} total record(s) - "
        f"{summary['Present']} Present, {summary['Absent']} Absent, "
        f"{summary['Late']} Late."
    )


@mcp.tool()
def mark_attendance(
    student_id: str, date: str, status: str, confirm: bool = False
) -> str:
    """Mark one student's attendance for one date.

    student_id: the student's roll number, e.g. 'S101' (case-sensitive).
    date: ISO date, YYYY-MM-DD.
    status: one of 'Present', 'Absent', 'Late'.
    confirm: set true only after the user has confirmed a warning about
        a student already having several Absent records this month.
    """
    tool_input = {
        "student_id": student_id,
        "date": date,
        "status": status,
        "confirm": confirm,
    }
    access_token = get_access_token()

    try:
        run_pre_hooks("mark_attendance", tool_input, access_token)
    except PreHookBlocked as blocked:
        log_tool_call(
            "mark_attendance", tool_input, "BLOCKED", str(blocked), TRIGGERED_BY
        )
        raise ToolError(str(blocked)) from blocked

    try:
        result = _call_skill(campushub.mark_attendance, **tool_input)
    except campushub.SkillError as error:
        log_tool_call(
            "mark_attendance", tool_input, "ERROR", str(error), TRIGGERED_BY
        )
        raise ToolError(str(error)) from error
    except Exception as error:
        log_tool_call(
            "mark_attendance", tool_input, "ERROR", str(error), TRIGGERED_BY
        )
        raise ToolError(f"Could not mark attendance: {error}") from error

    log_tool_call("mark_attendance", tool_input, "OK", str(result), TRIGGERED_BY)
    return f"Marked {student_id} as {status} on {date} (record id {result['id']})."


@mcp.tool()
def get_at_risk_students(threshold: float) -> str:
    """Find every student whose attendance percentage (Present records
    / total records) is below a threshold.

    threshold: cutoff percentage, 0-100. Students below this are returned.
    """
    tool_input = {"threshold": threshold}
    try:
        result = _call_skill(campushub.get_at_risk_students, threshold=threshold)
    except Exception as error:
        log_tool_call(
            "get_at_risk_students", tool_input, "ERROR", str(error), TRIGGERED_BY
        )
        raise ToolError(f"Could not compute at-risk students: {error}") from error

    log_tool_call(
        "get_at_risk_students", tool_input, "OK", str(result), TRIGGERED_BY
    )
    if not result["at_risk_students"]:
        return f"No students below {threshold}% attendance."
    lines = [
        f"{s['student_id']} ({s['name']}): {s['attendance_percentage']}%"
        for s in result["at_risk_students"]
    ]
    return (
        f"{len(result['at_risk_students'])} student(s) below {threshold}%:\n"
        + "\n".join(lines)
    )


if __name__ == "__main__":
    mcp.run()
