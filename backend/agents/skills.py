"""Week 4 Day 2: skills (tools) the agent can call.

Each skill is a real HTTP call to the actual Week 2/3 REST API - not a
shortcut into the Django ORM, and not mocked data. The agent authenticates
through /api/auth/login/ like any other client, so it's bound by the exact
same RBAC rules a human user would be (e.g. mark_attendance fails for it
unless AGENT_USERNAME is an admin account).

TOOL_SCHEMAS is what gets handed to Claude so it knows what tools exist
and what arguments each one takes. SKILL_FUNCTIONS maps each tool name to
the Python function that actually executes it - the management command
uses this to dispatch a tool_use request to the right implementation.
"""

import httpx
from django.conf import settings

from agents.memory import remember
from agents.plugins import PLUGIN_FUNCTIONS, PLUGIN_TOOL_SCHEMAS


class SkillError(Exception):
    """Raised when a skill can't complete - caught by the command and
    reported back to Claude as a tool error instead of crashing the loop."""


def _headers(access_token: str) -> dict:
    return {"Authorization": f"Bearer {access_token}"}


def _get_student_by_student_id(access_token: str, student_id: str) -> dict:
    """Looks up a student by their human-readable roll number (e.g.
    "S101"), not the internal numeric database id - that's what a
    natural-language question will actually reference.

    Matches case-sensitively on purpose: student_id has no case-insensitive
    uniqueness constraint, so "S101" and "s101" can both exist as distinct
    real students. A case-insensitive match here would silently resolve
    both to whichever one happened to sort first, quietly answering
    questions about one student with another student's data."""
    response = httpx.get(
        f"{settings.AGENT_API_BASE_URL}/students/",
        headers=_headers(access_token),
        params={"page_size": 200},
    )
    response.raise_for_status()
    for student in response.json()["results"]:
        if student["student_id"] == student_id:
            return student
    raise SkillError(f"No student found with student_id '{student_id}'.")


def get_attendance_summary(
    access_token: str,
    student_id: str,
    start_date: str | None = None,
    end_date: str | None = None,
) -> dict:
    """Counts Present/Absent/Late for one student, optionally within a
    date range. Real calls: GET /api/students/ (to resolve the roll
    number to a database id) then GET /api/records/?student=<id>."""
    student = _get_student_by_student_id(access_token, student_id)

    response = httpx.get(
        f"{settings.AGENT_API_BASE_URL}/records/",
        headers=_headers(access_token),
        params={"student": student["id"], "page_size": 500},
    )
    response.raise_for_status()
    records = response.json()["results"]

    if start_date:
        records = [r for r in records if r["date"] >= start_date]
    if end_date:
        records = [r for r in records if r["date"] <= end_date]

    summary = {"Present": 0, "Absent": 0, "Late": 0}
    for record in records:
        summary[record["status"]] = summary.get(record["status"], 0) + 1

    return {
        "student_id": student["student_id"],
        "name": student["name"],
        "total_records": len(records),
        **summary,
    }


def mark_attendance(
    access_token: str,
    student_id: str,
    date: str,
    status: str,
    confirm: bool = False,
) -> dict:
    """Creates one attendance record. Real call: POST /api/records/ -
    fails with the real backend's actual error (e.g. 403 if the agent
    isn't logged in as an admin, 400 if a record already exists for
    that student/date) rather than silently succeeding.

    confirm is read by the excessive-absences pre-hook in hooks.py, not
    by this function - it's part of the schema so the model can pass it
    back in, but marking attendance itself doesn't care about it."""
    student = _get_student_by_student_id(access_token, student_id)

    response = httpx.post(
        f"{settings.AGENT_API_BASE_URL}/records/",
        headers=_headers(access_token),
        json={"student": student["id"], "date": date, "status": status},
    )
    if response.status_code >= 400:
        raise SkillError(
            f"Backend rejected the request ({response.status_code}): "
            f"{response.text}"
        )

    return response.json()


def get_at_risk_students(access_token: str, threshold: float) -> dict:
    """Finds students whose Present-rate is below the threshold. Real
    calls: GET /api/students/ and GET /api/records/, then the
    percentage math happens here, not on the backend or inside the
    model - the backend endpoints stay generic CRUD."""
    students_response = httpx.get(
        f"{settings.AGENT_API_BASE_URL}/students/",
        headers=_headers(access_token),
        params={"page_size": 200},
    )
    students_response.raise_for_status()
    students = students_response.json()["results"]

    records_response = httpx.get(
        f"{settings.AGENT_API_BASE_URL}/records/",
        headers=_headers(access_token),
        params={"page_size": 500},
    )
    records_response.raise_for_status()
    records = records_response.json()["results"]

    records_by_student: dict[int, list[dict]] = {}
    for record in records:
        records_by_student.setdefault(record["student"], []).append(record)

    at_risk = []
    for student in students:
        student_records = records_by_student.get(student["id"], [])
        if not student_records:
            continue  # no data yet - not "at risk", just untracked
        present_count = sum(
            1 for r in student_records if r["status"] == "Present"
        )
        percentage = round(present_count / len(student_records) * 100, 1)
        if percentage < threshold:
            at_risk.append(
                {
                    "student_id": student["student_id"],
                    "name": student["name"],
                    "attendance_percentage": percentage,
                }
            )

    return {"threshold": threshold, "at_risk_students": at_risk}


def list_students(access_token: str) -> dict:
    """Lists every student currently in the system. Real call: GET
    /api/students/ - this is the "what's already there" half of the
    roster-diffing demo, so create_student never runs against a guess."""
    response = httpx.get(
        f"{settings.AGENT_API_BASE_URL}/students/",
        headers=_headers(access_token),
        params={"page_size": 200},
    )
    response.raise_for_status()
    students = response.json()["results"]
    return {
        "count": len(students),
        "students": [
            {
                "student_id": s["student_id"],
                "name": s["name"],
                "department": s["department"],
            }
            for s in students
        ],
    }


def create_student(
    access_token: str, student_id: str, name: str, department: str
) -> dict:
    """Creates one new student record. Real call: POST /api/students/ -
    fails with the real backend's actual validation error (e.g. 400 if
    student_id already exists or isn't alphanumeric) rather than
    silently succeeding."""
    response = httpx.post(
        f"{settings.AGENT_API_BASE_URL}/students/",
        headers=_headers(access_token),
        json={"student_id": student_id, "name": name, "department": department},
    )
    if response.status_code >= 400:
        raise SkillError(
            f"Backend rejected the request ({response.status_code}): "
            f"{response.text}"
        )
    return response.json()


def remember_fact(access_token: str, key: str, value: str) -> dict:
    """Persists one fact to the local key-value store (agents/agent_memory.json)
    so it's still there in a brand new process, not just this conversation.
    access_token is unused - remembering a fact isn't a backend API call,
    it's local state - but every skill is dispatched the same way from
    ask_agent, so the signature stays consistent."""
    remember(key, value)
    return {"remembered": key, "value": value}


TOOL_SCHEMAS = [
    {
        "name": "get_attendance_summary",
        "description": (
            "Get a count of Present/Absent/Late attendance records for "
            "one student, optionally limited to a date range. Use this "
            "when asked how many times a specific student was present, "
            "absent, or late."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "student_id": {
                    "type": "string",
                    "description": (
                        "The student's roll number, e.g. 'S101' - not "
                        "an internal database ID. Case-sensitive: match "
                        "the exact capitalization the user gave you."
                    ),
                },
                "start_date": {
                    "type": "string",
                    "description": (
                        "Optional. ISO date (YYYY-MM-DD). Only include "
                        "records on or after this date."
                    ),
                },
                "end_date": {
                    "type": "string",
                    "description": (
                        "Optional. ISO date (YYYY-MM-DD). Only include "
                        "records on or before this date."
                    ),
                },
            },
            "required": ["student_id"],
        },
    },
    {
        "name": "mark_attendance",
        "description": (
            "Create a new attendance record for one student on one "
            "date. Fails if a record already exists for that student "
            "on that date, or if the logged-in account isn't an admin."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "student_id": {
                    "type": "string",
                    "description": (
                        "The student's roll number, e.g. 'S101'. "
                        "Case-sensitive: match the exact capitalization "
                        "the user gave you."
                    ),
                },
                "date": {
                    "type": "string",
                    "description": "ISO date (YYYY-MM-DD) to mark.",
                },
                "status": {
                    "type": "string",
                    "enum": ["Present", "Absent", "Late"],
                    "description": "The attendance status to record.",
                },
                "confirm": {
                    "type": "boolean",
                    "description": (
                        "Set to true only after the user has explicitly "
                        "confirmed a warning about this student already "
                        "having several Absent records this month. Omit "
                        "or leave false on a normal call."
                    ),
                },
            },
            "required": ["student_id", "date", "status"],
        },
    },
    {
        "name": "get_at_risk_students",
        "description": (
            "Find every student whose attendance percentage (Present "
            "records / total records) is below a given threshold. Use "
            "this when asked which students are at risk, falling "
            "behind, or below a minimum attendance requirement."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "threshold": {
                    "type": "number",
                    "description": (
                        "Attendance percentage threshold, 0-100. "
                        "Students below this are returned."
                    ),
                },
            },
            "required": ["threshold"],
        },
    },
    {
        "name": "list_students",
        "description": (
            "List every student currently in the system, with their "
            "roll number, name, and department. Use this to check who's "
            "already registered before adding anyone new."
        ),
        "input_schema": {"type": "object", "properties": {}},
    },
    {
        "name": "create_student",
        "description": (
            "Add a new student to the system. Fails if the student_id "
            "is already taken or isn't purely alphanumeric."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "student_id": {
                    "type": "string",
                    "description": "New unique roll number, letters/numbers only.",
                },
                "name": {"type": "string", "description": "The student's full name."},
                "department": {
                    "type": "string",
                    "description": "The student's department, e.g. 'CS'.",
                },
            },
            "required": ["student_id", "name", "department"],
        },
    },
    {
        "name": "remember_fact",
        "description": (
            "Persist a fact or preference so it's remembered in future "
            "sessions, not just this conversation. Use this when the "
            "user asks you to remember something - a display "
            "preference (e.g. 'always show attendance as a "
            "percentage'), or a flag about a student (e.g. 'Ali is "
            "at-risk'). Pick a short, stable key so the same fact "
            "gets overwritten instead of duplicated next time."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "key": {
                    "type": "string",
                    "description": (
                        "A short, stable identifier for this fact, "
                        "e.g. 'attendance_display_preference' or "
                        "'at_risk_flag_S101'."
                    ),
                },
                "value": {
                    "type": "string",
                    "description": "The fact or preference to remember.",
                },
            },
            "required": ["key", "value"],
        },
    },
] + PLUGIN_TOOL_SCHEMAS

SKILL_FUNCTIONS = {
    "get_attendance_summary": get_attendance_summary,
    "mark_attendance": mark_attendance,
    "get_at_risk_students": get_at_risk_students,
    "list_students": list_students,
    "create_student": create_student,
    "remember_fact": remember_fact,
    **PLUGIN_FUNCTIONS,
}
