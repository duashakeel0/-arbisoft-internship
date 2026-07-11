import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
class TestRegister:
    def test_register_returns_201_with_tokens(self, api_client):
        response = api_client.post(
            "/api/auth/register/",
            {"username": "newuser", "password": "a-strong-passw0rd"},
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert "access" in response.json()
        assert "refresh" in response.json()

    def test_register_hashes_the_password(self, api_client):
        api_client.post(
            "/api/auth/register/",
            {"username": "newuser", "password": "a-strong-passw0rd"},
        )

        user = User.objects.get(username="newuser")
        assert user.password != "a-strong-passw0rd"
        assert user.check_password("a-strong-passw0rd")

    def test_register_missing_username_returns_400(self, api_client):
        response = api_client.post(
            "/api/auth/register/", {"password": "a-strong-passw0rd"}
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_weak_password_returns_400(self, api_client):
        response = api_client.post(
            "/api/auth/register/", {"username": "newuser", "password": "123"}
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_duplicate_username_returns_400(self, api_client):
        User.objects.create_user(username="taken", password="a-strong-passw0rd")

        response = api_client.post(
            "/api/auth/register/",
            {"username": "taken", "password": "another-strong-pw"},
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestLogin:
    def test_login_returns_200_with_tokens(self, api_client):
        User.objects.create_user(username="loginuser", password="a-strong-passw0rd")

        response = api_client.post(
            "/api/auth/login/",
            {"username": "loginuser", "password": "a-strong-passw0rd"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.json()
        assert "refresh" in response.json()

    def test_login_wrong_password_returns_401(self, api_client):
        User.objects.create_user(username="loginuser", password="a-strong-passw0rd")

        response = api_client.post(
            "/api/auth/login/",
            {"username": "loginuser", "password": "wrong-password"},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestRefresh:
    def test_refresh_returns_new_access_token(self, api_client):
        User.objects.create_user(username="refreshuser", password="a-strong-passw0rd")
        login_response = api_client.post(
            "/api/auth/login/",
            {"username": "refreshuser", "password": "a-strong-passw0rd"},
        )
        refresh_token = login_response.json()["refresh"]

        response = api_client.post(
            "/api/auth/refresh/", {"refresh": refresh_token}
        )

        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.json()

    def test_refresh_with_garbage_token_returns_401(self, api_client):
        response = api_client.post(
            "/api/auth/refresh/", {"refresh": "not-a-real-token"}
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestWeek2EndpointsRequireAuth:
    def test_students_list_returns_401_without_token(self, api_client):
        response = api_client.get("/api/students/")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_records_list_returns_401_without_token(self, api_client):
        response = api_client.get("/api/records/")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_students_list_returns_200_with_valid_token(self, api_client):
        User.objects.create_user(username="authed", password="a-strong-passw0rd")
        login_response = api_client.post(
            "/api/auth/login/",
            {"username": "authed", "password": "a-strong-passw0rd"},
        )
        access_token = login_response.json()["access"]

        response = api_client.get(
            "/api/students/", HTTP_AUTHORIZATION=f"Bearer {access_token}"
        )

        assert response.status_code == status.HTTP_200_OK
