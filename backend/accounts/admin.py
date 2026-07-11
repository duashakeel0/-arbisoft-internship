from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User


class CampusHubUserAdmin(UserAdmin):
    # is_active is already filterable by default (Django's UserAdmin
    # includes it in list_filter) - surfacing it in list_display too
    # makes pending registrations obvious without opening each user.
    list_display = (*UserAdmin.list_display, "is_active")
    actions = (*UserAdmin.actions, "approve_users")

    @admin.action(description="Approve selected users (grant portal access)")
    def approve_users(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f"Approved {updated} user(s).")


admin.site.unregister(User)
admin.site.register(User, CampusHubUserAdmin)
