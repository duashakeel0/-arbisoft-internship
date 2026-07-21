"""Week 5 Day 2: structured output schemas for the worker agents.

Each worker returns raw JSON text from an LLM response - text the model
generated, not a guaranteed-correct data structure. Before the
supervisor is allowed to reason over a worker's result, it gets parsed
and validated against one of these Pydantic models. A worker that
returns the wrong type for a field, or drops a required one, fails
loudly right here at the hand-off boundary - instead of the bad value
silently flowing into the supervisor's next decision and corrupting
whatever it does with it.
"""

from pydantic import BaseModel, Field


class StudentAttendanceLine(BaseModel):
    student_id: str
    name: str
    present: int = Field(ge=0)
    absent: int = Field(ge=0)
    late: int = Field(ge=0)


class WeeklyAttendanceReport(BaseModel):
    """Worker A (Reporter)'s structured output."""

    students: list[StudentAttendanceLine]
    total_present: int = Field(ge=0)
    total_absent: int = Field(ge=0)
    total_late: int = Field(ge=0)
    summary: str


class AtRiskEntry(BaseModel):
    student_id: str
    name: str
    attendance_percentage: float = Field(ge=0, le=100)
    recommendation: str


class AtRiskReport(BaseModel):
    """Worker B (Risk Analyser)'s structured output."""

    threshold: float
    flagged: list[AtRiskEntry]
    summary: str
