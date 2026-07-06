from datetime import date

from rest_framework import serializers

from .models import AttendanceRecord


class AttendanceRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttendanceRecord
        fields = ["id", "student", "date", "status", "marked_at"]
        read_only_fields = ["marked_at"]

    def validate_date(self, value):
        if value > date.today():
            raise serializers.ValidationError("date cannot be in the future.")
        return value

    def validate(self, attrs):
        student = attrs.get("student", getattr(self.instance, "student", None))
        record_date = attrs.get("date", getattr(self.instance, "date", None))

        duplicates = AttendanceRecord.objects.filter(student=student, date=record_date)
        if self.instance:
            duplicates = duplicates.exclude(pk=self.instance.pk)

        if duplicates.exists():
            raise serializers.ValidationError(
                "An attendance record already exists for this student on this date."
            )

        return attrs
