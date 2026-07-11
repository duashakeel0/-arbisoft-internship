import re

from rest_framework import serializers

from .models import Student

STUDENT_ID_PATTERN = re.compile(r"^[A-Za-z0-9]+$")


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ["id", "student_id", "name", "department"]

    def validate_student_id(self, value):
        if not STUDENT_ID_PATTERN.match(value):
            raise serializers.ValidationError(
                "student_id must contain only letters and numbers."
            )
        return value

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("name cannot be blank.")
        return value

    def validate_department(self, value):
        if not value.strip():
            raise serializers.ValidationError("department cannot be blank.")
        return value
