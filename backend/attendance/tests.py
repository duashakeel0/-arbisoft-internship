from datetime import date, timedelta

import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient

from students.models import Student

from .models import AttendanceRecord


@pytest.fixture
def api_client(db):
    # Admin by default - these tests exercise baseline CRUD, which is
    # only fully available to admins now. See TestAttendanceRBAC for
    # the regular-user (non-admin) behavior.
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


@pytest.fixture
def student(db):
    return Student.objects.create(
        student_id="S301", name="Ayesha", department="Data Science"
    )


@pytest.mark.django_db
class TestAttendanceRecordAPI:
    def test_list_records_empty(self, api_client):
        response = api_client.get("/api/records/")

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["results"] == []

    def test_create_record_returns_201(self, api_client, student):
        response = api_client.post(
            "/api/records/",
            {"student": student.id, "date": "2026-07-06", "status": "Present"},
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert AttendanceRecord.objects.count() == 1

        # Payload shape, not just the status code - a caller relies on
        # every one of these keys being present with the right value.
        body = response.json()
        assert body["student"] == student.id
        assert body["date"] == "2026-07-06"
        assert body["status"] == "Present"
        assert "id" in body
        assert "marked_at" in body

    def test_create_record_missing_date_returns_400(self, api_client, student):
        response = api_client.post(
            "/api/records/",
            {"student": student.id, "status": "Present"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "date" in response.json()

    def test_create_record_future_date_returns_400(self, api_client, student):
        future_date = (date.today() + timedelta(days=1)).isoformat()

        response = api_client.post(
            "/api/records/",
            {"student": student.id, "date": future_date, "status": "Present"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_duplicate_record_returns_400(self, api_client, student):
        api_client.post(
            "/api/records/",
            {"student": student.id, "date": "2026-07-06", "status": "Present"},
        )

        response = api_client.post(
            "/api/records/",
            {"student": student.id, "date": "2026-07-06", "status": "Absent"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_record_malformed_date_returns_400(self, api_client, student):
        response = api_client.post(
            "/api/records/",
            {"student": student.id, "date": "not-a-date", "status": "Present"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "date" in response.json()

    def test_create_record_invalid_status_returns_400(self, api_client, student):
        response = api_client.post(
            "/api/records/",
            {"student": student.id, "date": "2026-07-06", "status": "Sick"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "status" in response.json()

    def test_retrieve_nonexistent_record_returns_404(self, api_client):
        response = api_client.get("/api/records/9999/")

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_record_returns_200(self, api_client, student):
        record = AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )

        response = api_client.put(
            f"/api/records/{record.id}/",
            {"student": student.id, "date": "2026-07-06", "status": "Late"},
        )

        assert response.status_code == status.HTTP_200_OK
        record.refresh_from_db()
        assert record.status == "Late"

    def test_partial_update_record_returns_200(self, api_client, student):
        record = AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )

        response = api_client.patch(
            f"/api/records/{record.id}/",
            {"status": "Late"},
        )

        assert response.status_code == status.HTTP_200_OK
        record.refresh_from_db()
        assert record.status == "Late"
        assert record.date.isoformat() == "2026-07-06"

    def test_delete_record_returns_204(self, api_client, student):
        record = AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )

        response = api_client.delete(f"/api/records/{record.id}/")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not AttendanceRecord.objects.filter(id=record.id).exists()


@pytest.mark.django_db
class TestAttendanceRBAC:
    def test_non_admin_cannot_create_record_returns_403(self, regular_client, student):
        client, _ = regular_client

        response = client.post(
            "/api/records/",
            {"student": student.id, "date": "2026-07-06", "status": "Present"},
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_non_admin_cannot_delete_own_record_returns_403(
        self, regular_client, student
    ):
        client, user = regular_client
        student.user = user
        student.save()
        record = AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )

        response = client.delete(f"/api/records/{record.id}/")

        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert AttendanceRecord.objects.filter(id=record.id).exists()

    def test_non_admin_only_sees_own_records(self, regular_client, student):
        client, user = regular_client
        own_student = Student.objects.create(
            student_id="OWN1", name="Owner", department="CS", user=user
        )
        AttendanceRecord.objects.create(
            student=own_student, date="2026-07-06", status="Present"
        )
        AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Absent"
        )

        response = client.get("/api/records/")

        assert response.status_code == status.HTTP_200_OK
        results = response.json()["results"]
        assert len(results) == 1
        assert results[0]["student"] == own_student.id

    def test_non_admin_cannot_retrieve_others_record_returns_404(
        self, regular_client, student
    ):
        client, _ = regular_client
        record = AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )

        response = client.get(f"/api/records/{record.id}/")

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_non_admin_can_update_own_record(self, regular_client, student):
        client, user = regular_client
        student.user = user
        student.save()
        record = AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )

        response = client.patch(f"/api/records/{record.id}/", {"status": "Late"})

        assert response.status_code == status.HTTP_200_OK
        record.refresh_from_db()
        assert record.status == "Late"

    def test_admin_sees_all_records(self, api_client, student):
        AttendanceRecord.objects.create(
            student=student, date="2026-07-06", status="Present"
        )
        other_student = Student.objects.create(
            student_id="S306", name="Other", department="CS"
        )
        AttendanceRecord.objects.create(
            student=other_student, date="2026-07-06", status="Absent"
        )

        response = api_client.get("/api/records/")

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["count"] == 2
