from rest_framework import permissions, viewsets

from .models import AttendanceRecord
from .permissions import IsAdminOrOwnRecord
from .serializers import AttendanceRecordSerializer


class AttendanceRecordViewSet(viewsets.ModelViewSet):
    queryset = AttendanceRecord.objects.all()
    serializer_class = AttendanceRecordSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrOwnRecord]

    def get_queryset(self):
        queryset = super().get_queryset()

        # Regular users only ever see their own student's records - this
        # is the scoping itself, not just a permission check. Without it,
        # a non-admin could still list every record even though writes
        # are blocked at the object level.
        if not self.request.user.is_staff:
            queryset = queryset.filter(student__user=self.request.user)

        student_id = self.request.query_params.get("student")
        if student_id:
            queryset = queryset.filter(student_id=student_id)

        date = self.request.query_params.get("date")
        if date:
            queryset = queryset.filter(date=date)

        return queryset
