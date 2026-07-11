"""Integration tests: a full flow across multiple endpoints, going
through the real HTTP auth handshake (register/login -> real JWT ->
Authorization header) rather than force_authenticate. A unit test
checks one function in isolation; an API test checks one endpoint;
this checks that the pieces actually work together end to end, the
way a real client would use them.
"""

import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient

from students.models import Student


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
class TestFullAuthCrudFlow:
    def test_register_login_create_read_delete(self, api_client):
        # 1. Register - creates the account and returns tokens, but a
        # freshly registered account is a regular (non-admin) user by
        # design (Week 3 Day 2's RBAC), and only admins can create or
        # delete students/attendance. Promoting this specific user to
        # admin here is standing in for how a real deployment
        # provisions its first admin - it's not bypassing the RBAC we
        # built, it's the same code path an admin request would use.
        register_response = api_client.post(
            "/api/auth/register/",
            {"username": "flowuser", "password": "a-strong-passw0rd"},
        )
        assert register_response.status_code == status.HTTP_201_CREATED

        user = User.objects.get(username="flowuser")
        user.is_staff = True
        user.save()

        # 2. Login - independent of the tokens register already
        # returned, proving the login endpoint itself works for this
        # account and its password was actually hashed/stored correctly.
        login_response = api_client.post(
            "/api/auth/login/",
            {"username": "flowuser", "password": "a-strong-passw0rd"},
        )
        assert login_response.status_code == status.HTTP_200_OK
        access_token = login_response.json()["access"]
        auth_header = {"HTTP_AUTHORIZATION": f"Bearer {access_token}"}

        # 3. Create - the token from step 2 authenticates a real write.
        create_response = api_client.post(
            "/api/students/",
            {
                "student_id": "FLOW01",
                "name": "Flow Student",
                "department": "Computer Science",
            },
            **auth_header,
        )
        assert create_response.status_code == status.HTTP_201_CREATED
        student_id = create_response.json()["id"]
        assert Student.objects.filter(id=student_id).exists()

        # 4. Read it back - same token, different endpoint.
        read_response = api_client.get(
            f"/api/students/{student_id}/", **auth_header
        )
        assert read_response.status_code == status.HTTP_200_OK
        assert read_response.json()["student_id"] == "FLOW01"

        # 5. Delete it - same token, write again.
        delete_response = api_client.delete(
            f"/api/students/{student_id}/", **auth_header
        )
        assert delete_response.status_code == status.HTTP_204_NO_CONTENT
        assert not Student.objects.filter(id=student_id).exists()

    def test_flow_fails_without_ever_authenticating(self, api_client):
        # Sanity check for the test above: skipping the login step
        # entirely should fail at the very first protected call, not
        # silently succeed. If this test fails, the flow above isn't
        # actually proving anything about authentication.
        response = api_client.post(
            "/api/students/",
            {
                "student_id": "NOAUTH",
                "name": "Should Not Be Created",
                "department": "CS",
            },
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED
        assert not Student.objects.filter(student_id="NOAUTH").exists()
