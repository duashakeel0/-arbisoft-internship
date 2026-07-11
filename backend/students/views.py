from rest_framework import permissions, viewsets

from .models import Student
from .permissions import IsAdminOrOwnStudent
from .serializers import StudentSerializer


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrOwnStudent]
