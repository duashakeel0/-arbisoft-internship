from django.db import models

from students.models import Student


class AttendanceRecord(models.Model):
    class Status(models.TextChoices):
        PRESENT = "Present", "Present"
        ABSENT = "Absent", "Absent"
        LATE = "Late", "Late"

    # One-to-many: a single Student can have many AttendanceRecords.
    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="attendance_records",
    )
    date = models.DateField()
    status = models.CharField(max_length=10, choices=Status.choices)
    marked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date", "-marked_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "date"],
                name="unique_attendance_per_student_per_date",
            ),
        ]

    def __str__(self):
        return f"{self.student.student_id} - {self.date} - {self.status}"
