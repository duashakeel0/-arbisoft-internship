import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
class TestRegister:
    def test_register_returns_201_pending_approval(self, api_client):
        response = api_client.post(
            "/api/auth/register/",
            {"username": "newuser", "password": "a-strong-passw0rd"},
        )

        assert response.status_code == status.HTTP_201_CREATED
        # No tokens - the account isn't usable until an admin approves it.
        assert "access" not in response.json()
        assert "refresh" not in response.json()
        assert "detail" in response.json()

    def test_register_creates_an_inactive_account(self, api_client):
        api_client.post(
            "/api/auth/register/",
            {"username": "newuser", "password": "a-strong-passw0rd"},
        )

        user = User.objects.get(username="newuser")
        assert user.is_active is False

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
class TestRegistrationApproval:
    def test_unapproved_user_cannot_login(self, api_client):
        api_client.post(
            "/api/auth/register/",
            {"username": "pendinguser", "password": "a-strong-passw0rd"},
        )

        response = api_client.post(
            "/api/auth/login/",
            {"username": "pendinguser", "password": "a-strong-passw0rd"},
        )

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_approved_user_can_login(self, api_client):
        api_client.post(
            "/api/auth/register/",
            {"username": "pendinguser", "password": "a-strong-passw0rd"},
        )

        # Simulates the admin using the "Approve selected users" action
        # in Django Admin.
        user = User.objects.get(username="pendinguser")
        user.is_active = True
        user.save()

        response = api_client.post(
            "/api/auth/login/",
            {"username": "pendinguser", "password": "a-strong-passw0rd"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.json()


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
class TestMe:
    def test_me_requires_authentication(self, api_client):
        response = api_client.get("/api/auth/me/")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_me_returns_current_user_info(self, api_client):
        user = User.objects.create_user(
            username="whoami", password="a-strong-passw0rd", is_staff=True
        )
        api_client.force_authenticate(user=user)

        response = api_client.get("/api/auth/me/")

        assert response.status_code == status.HTTP_200_OK
        body = response.json()
        assert body["username"] == "whoami"
        assert body["is_staff"] is True


@pytest.mark.django_db
class TestPendingUsers:
    def test_non_admin_cannot_list_pending_users_returns_403(self, api_client):
        regular = User.objects.create_user(
            username="regular", password="a-strong-passw0rd"
        )
        api_client.force_authenticate(user=regular)

        response = api_client.get("/api/auth/pending-users/")

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_admin_sees_only_inactive_users(self, api_client):
        admin = User.objects.create_user(
            username="admin1", password="a-strong-passw0rd", is_staff=True
        )
        api_client.force_authenticate(user=admin)

        User.objects.create_user(
            username="pending1", password="a-strong-passw0rd", is_active=False
        )
        User.objects.create_user(
            username="already_active", password="a-strong-passw0rd"
        )

        response = api_client.get("/api/auth/pending-users/")

        assert response.status_code == status.HTTP_200_OK
        usernames = [user["username"] for user in response.json()["results"]]
        assert "pending1" in usernames
        assert "already_active" not in usernames
        assert "admin1" not in usernames


@pytest.mark.django_db
class TestApproveUser:
    def test_non_admin_cannot_approve_returns_403(self, api_client):
        regular = User.objects.create_user(
            username="regular", password="a-strong-passw0rd"
        )
        pending = User.objects.create_user(
            username="pending1", password="a-strong-passw0rd", is_active=False
        )
        api_client.force_authenticate(user=regular)

        response = api_client.post(f"/api/auth/pending-users/{pending.id}/approve/")

        assert response.status_code == status.HTTP_403_FORBIDDEN
        pending.refresh_from_db()
        assert pending.is_active is False

    def test_admin_can_approve_a_pending_user(self, api_client):
        admin = User.objects.create_user(
            username="admin1", password="a-strong-passw0rd", is_staff=True
        )
        pending = User.objects.create_user(
            username="pending1", password="a-strong-passw0rd", is_active=False
        )
        api_client.force_authenticate(user=admin)

        response = api_client.post(f"/api/auth/pending-users/{pending.id}/approve/")

        assert response.status_code == status.HTTP_200_OK
        pending.refresh_from_db()
        assert pending.is_active is True

        # And the approval actually unblocks login, not just the flag.
        api_client.force_authenticate(user=None)
        login_response = api_client.post(
            "/api/auth/login/",
            {"username": "pending1", "password": "a-strong-passw0rd"},
        )
        assert login_response.status_code == status.HTTP_200_OK

    def test_admin_approving_nonexistent_user_returns_404(self, api_client):
        admin = User.objects.create_user(
            username="admin1", password="a-strong-passw0rd", is_staff=True
        )
        api_client.force_authenticate(user=admin)

        response = api_client.post("/api/auth/pending-users/9999/approve/")

        assert response.status_code == status.HTTP_404_NOT_FOUND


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
