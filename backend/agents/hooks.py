"""Week 4 Day 4: pre/post hooks around every tool call - the agent's
safety layer and audit trail.

The agent is not trusted by default just because a skill exists: a
pre-hook runs before a skill executes and can refuse to run it at all,
so a bad call never reaches the real backend. A post-hook runs after
(success, error, *or* a block) and only records what happened - it
can't change the outcome, it just makes sure there's a trace of it.
"""

import logging
from datetime import date as date_cls
from pathlib import Path

import httpx
from django.conf import settings

from agents.skills import _get_student_by_student_id, _headers

AUDIT_LOG_FILE = Path(__file__).resolve().parent / "agent_audit.log"

# A plain text log, not JSON - the acceptance criteria is that a human
# can open this file and read it, not that another program can parse it.
_logger = logging.getLogger("agents.audit")
if not _logger.handlers:
    _handler = logging.FileHandler(AUDIT_LOG_FILE, encoding="utf-8")
    _handler.setFormatter(
        logging.Formatter("%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M:%S")
    )
    _logger.addHandler(_handler)
    _logger.setLevel(logging.INFO)
    _logger.propagate = False


class PreHookBlocked(Exception):
    """Raised by a pre-hook to stop a tool call before it reaches the
    real backend. The message is shown to the user via Claude, and (for
    mark_attendance) explains exactly how to override it if they mean it."""


def _format_inputs(tool_input: dict) -> str:
    return ", ".join(f"{key}={value}" for key, value in tool_input.items())


def _monthly_absence_count(access_token: str, student_pk: int, today: date_cls) -> int:
    response = httpx.get(
        f"{settings.AGENT_API_BASE_URL}/records/",
        headers=_headers(access_token),
        params={"student": student_pk, "page_size": 500},
    )
    response.raise_for_status()
    month_prefix = today.strftime("%Y-%m")
    return sum(
        1
        for record in response.json()["results"]
        if record["status"] == "Absent" and record["date"].startswith(month_prefix)
    )


def _check_excessive_absences(tool_input: dict, access_token: str) -> None:
    """Pre-hook for mark_attendance: refuses to silently add another
    Absent for a student who already has 5+ this month. The agent has
    to be told confirm=true before it's allowed to proceed, so a pattern
    like this can't slip through as just another routine call."""
    if tool_input.get("status") != "Absent" or tool_input.get("confirm"):
        return

    student = _get_student_by_student_id(access_token, tool_input["student_id"])
    count = _monthly_absence_count(access_token, student["id"], date_cls.today())
    if count >= 5:
        raise PreHookBlocked(
            f"{student['student_id']} ({student['name']}) has already "
            f"been marked Absent {count} times this month. Call "
            f"mark_attendance again with confirm=true if you want to "
            f"record this one anyway."
        )


PRE_HOOKS = {
    "mark_attendance": _check_excessive_absences,
}


def run_pre_hooks(tool_name: str, tool_input: dict, access_token: str) -> None:
    """Raises PreHookBlocked if the matching pre-hook refuses this call.
    Tools with no registered pre-hook always pass through."""
    hook = PRE_HOOKS.get(tool_name)
    if hook:
        hook(tool_input, access_token)


def log_tool_call(
    tool_name: str, tool_input: dict, outcome: str, detail: str, triggered_by: str
) -> None:
    """Post-hook: records every tool call attempt, whatever happened to
    it. outcome is one of OK / BLOCKED / ERROR - this runs regardless of
    which one it was, because a blocked or failed attempt is exactly the
    kind of thing an audit trail exists to catch."""
    _logger.info(
        "%-7s | %-22s | %-60s | %s | by %s",
        outcome,
        tool_name,
        _format_inputs(tool_input),
        detail,
        triggered_by,
    )
