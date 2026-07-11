import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient

from .models import Student


@pytest.fixture
def api_client(db):
    # Admin by default - these tests exercise baseline CRUD, which is
    # only fully available to admins now. See TestStudentRBAC for the
    # regular-user (non-admin) behavior.
    client = APIClient()
    user = User.objects.create_user(
        username="tester", password="a-strong-passw0rd", is_staff=True
    )
    client.force_authenticate(user=user)
    return client


@pytest.fixture
def regular_client(db):
    client = APIClient()
    user = User.objects.create_user(username="regular", password="a-strong-passw0rd")
    client.force_authenticate(user=user)
    return client, user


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

        # Payload shape, not just the status code.
        body = response.json()
        assert body["student_id"] == "S201"
        assert body["name"] == "Zara Malik"
        assert body["department"] == "Data Science"
        assert "id" in body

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


@pytest.mark.django_db
class TestStudentRBAC:
    def test_non_admin_cannot_create_student_returns_403(self, regular_client):
        client, _ = regular_client

        response = client.post(
            "/api/students/",
            {"student_id": "S301", "name": "New Student", "department": "CS"},
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_non_admin_cannot_delete_student_returns_403(self, regular_client):
        client, _ = regular_client
        student = Student.objects.create(
            student_id="S302", name="Other", department="CS"
        )

        response = client.delete(f"/api/students/{student.id}/")

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert Student.objects.filter(id=student.id).exists()

    def test_non_admin_can_read_any_student(self, regular_client):
        client, _ = regular_client
        student = Student.objects.create(
            student_id="S303", name="Other", department="CS"
        )

        response = client.get(f"/api/students/{student.id}/")

        assert response.status_code == status.HTTP_200_OK

    def test_non_admin_can_update_own_student(self, regular_client):
        client, user = regular_client
        student = Student.objects.create(
            student_id="S304", name="Me", department="CS", user=user
        )

        response = client.patch(
            f"/api/students/{student.id}/", {"department": "Data Science"}
        )

        assert response.status_code == status.HTTP_200_OK
        student.refresh_from_db()
        assert student.department == "Data Science"

    def test_non_admin_cannot_update_others_student_returns_403(self, regular_client):
        client, _ = regular_client
        other_student = Student.objects.create(
            student_id="S305", name="Other", department="CS"
        )

        response = client.patch(
            f"/api/students/{other_student.id}/", {"department": "Data Science"}
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN
