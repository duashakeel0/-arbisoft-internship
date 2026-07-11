from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import ApproveUserView, MeView, PendingUsersView, RegisterView

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", TokenObtainPairView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", MeView.as_view(), name="auth-me"),
    path(
        "auth/pending-users/", PendingUsersView.as_view(), name="pending-users"
    ),
    path(
        "auth/pending-users/<int:pk>/approve/",
        ApproveUserView.as_view(),
        name="approve-user",
    ),
]
