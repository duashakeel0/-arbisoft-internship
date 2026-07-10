from django.contrib import admin

from .models import AttendanceRecord


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ["student", "date", "status", "marked_at"]
    ordering = ["-date", "-marked_at"]
    list_filter = ["status", "date"]
    search_fields = ["student__name", "student__student_id"]
    date_hierarchy = "date"
    autocomplete_fields = ["student"]
