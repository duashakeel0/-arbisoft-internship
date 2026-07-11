from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsAdminOrOwnStudent(BasePermission):
    """Admins (is_staff) can do anything. Everyone else can read any
    student (it's a directory) and update only their own linked
    record - create/delete are admin-only."""

    def has_permission(self, request, view):
        if request.user.is_staff:
            return True
        if request.method in SAFE_METHODS:
            return True
        # PUT/PATCH pass here; has_object_permission narrows it to "own".
        # POST (create) and DELETE fall through to the default False.
        return request.method in ("PUT", "PATCH")

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        if request.method in SAFE_METHODS:
            return True
        return obj.user_id == request.user.id
