from django.contrib import admin

from attendance.models import AttendanceRecord

from .models import Student


class AttendanceRecordInline(admin.TabularInline):
    model = AttendanceRecord
    extra = 1


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ["student_id", "name", "department", "user"]
    search_fields = ["student_id", "name", "department"]
    list_filter = ["department"]
    autocomplete_fields = ["user"]
    inlines = [AttendanceRecordInline]
