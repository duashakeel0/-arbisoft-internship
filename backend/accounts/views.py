from django.contrib.auth.models import User
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import RegisterSerializer, UserSerializer


class MeView(generics.RetrieveAPIView):
    """Tells the frontend who's logged in and whether they're an
    admin - a JWT's payload doesn't carry is_staff by default, so
    this is how the app decides whether to show the Approvals page."""

    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class PendingUsersView(generics.ListAPIView):
    """Admin-only: everyone still waiting on approval (is_active=False)."""

    permission_classes = [permissions.IsAdminUser]
    serializer_class = UserSerializer
    queryset = User.objects.filter(is_active=False).order_by("-date_joined")


class ApproveUserView(APIView):
    """Admin-only: grants portal access to one pending user."""

    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        user = generics.get_object_or_404(User, pk=pk)
        user.is_active = True
        user.save(update_fields=["is_active"])
        return Response(UserSerializer(user).data)


class RegisterView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # No tokens here - the account is inactive until an admin
        # approves it, so a token would be useless (login will 401
        # until then anyway). Confirm submission instead.
        return Response(
            {
                "detail": (
                    "Registration submitted. An admin will review your "
                    "account before you can log in."
                ),
            },
            status=status.HTTP_201_CREATED,
        )
