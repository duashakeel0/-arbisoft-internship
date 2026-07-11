import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient

from .models import Student


@pytest.fixture
def api_client(db):
    client = APIClient()
    user = User.objects.create_user(username="tester", password="a-strong-passw0rd")
    client.force_authenticate(user=user)
    return client


@pytest.mark.django_db
class TestStudentAPI:
    def test_list_students_empty(self, api_client):
        response = api_client.get("/api/students/")

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["results"] == []

    def test_create_student_returns_201(self, api_client):
        response = api_client.post(
            "/api/students/",
            {"student_id": "S201", "name": "Zara Malik", "department": "Data Science"},
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert Student.objects.count() == 1

    def test_create_student_missing_name_returns_400(self, api_client):
        response = api_client.post(
            "/api/students/",
            {"student_id": "S202", "department": "Data Science"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "name" in response.json()

    def test_create_student_invalid_student_id_format_returns_400(self, api_client):
        response = api_client.post(
            "/api/students/",
            {
                "student_id": "S-202!",
                "name": "Zara Malik",
                "department": "Data Science",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "student_id" in response.json()

    def test_retrieve_student_returns_200(self, api_client):
        student = Student.objects.create(
            student_id="S203", name="Ali", department="Computer Science"
        )

        response = api_client.get(f"/api/students/{student.id}/")

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["student_id"] == "S203"

    def test_retrieve_nonexistent_student_returns_404(self, api_client):
        response = api_client.get("/api/students/9999/")

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_student_returns_200(self, api_client):
        student = Student.objects.create(
            student_id="S204", name="Bilal", department="Computer Science"
        )

        response = api_client.put(
            f"/api/students/{student.id}/",
            {
                "student_id": "S204",
                "name": "Bilal Hussain",
                "department": "Software Engineering",
            },
        )

        assert response.status_code == status.HTTP_200_OK
        student.refresh_from_db()
        assert student.name == "Bilal Hussain"

    def test_partial_update_student_returns_200(self, api_client):
        student = Student.objects.create(
            student_id="S206", name="Hamza", department="Computer Science"
        )

        response = api_client.patch(
            f"/api/students/{student.id}/",
            {"department": "Data Science"},
        )

        assert response.status_code == status.HTTP_200_OK
        student.refresh_from_db()
        assert student.department == "Data Science"
        assert student.name == "Hamza"

    def test_delete_student_returns_204(self, api_client):
        student = Student.objects.create(
            student_id="S205", name="Sara", department="Computer Science"
        )

        response = api_client.delete(f"/api/students/{student.id}/")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not Student.objects.filter(id=student.id).exists()
