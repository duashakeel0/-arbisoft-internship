from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    """Read-only - used for /me and the pending-approvals list. Never
    exposes password/is_superuser, just enough for the frontend to
    know who's logged in and what to show an admin reviewing signups."""

    class Meta:
        model = User
        fields = ["id", "username", "is_staff", "is_active", "date_joined"]
        read_only_fields = fields


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["id", "username", "password"]

    def create(self, validated_data):
        # create_user() hashes the password (PBKDF2 by default) - the
        # raw value never touches the database. is_active=False means
        # this account can't log in yet - an admin has to approve it
        # first (see accounts/admin.py's "Approve selected users"
        # action). Django's own auth backend already refuses to
        # authenticate an inactive user, so login is blocked for free.
        return User.objects.create_user(
            username=validated_data["username"],
            password=validated_data["password"],
            is_active=False,
        )
