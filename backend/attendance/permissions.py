from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsAdminOrOwnRecord(BasePermission):
    """Admins (is_staff) can do anything, including create/delete.
    Everyone else can only read/update attendance records that belong
    to their own linked student - they can't create or delete records
    at all, and get_queryset() (not this class) keeps other students'
    records out of their list/retrieve results in the first place."""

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
        return obj.student.user_id == request.user.id
