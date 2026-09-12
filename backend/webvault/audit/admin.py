from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = (
        'timestamp',
        'user',
        'action',
        'object_type',
        'object_id',
        'description',
        'ip_address',
    )
    list_filter = ('action', 'object_type', 'timestamp')
    search_fields = ('user__username', 'description', 'object_type')
    date_hierarchy = 'timestamp'
    readonly_fields = (
        'user', 'action', 'object_type', 'object_id',
        'description', 'metadata', 'ip_address',
        'user_agent', 'timestamp',
    )

    def has_add_permission(self, request):
        return False  # Immutable

    def has_change_permission(self, request, obj=None):
        return False  # Immutable

    def has_delete_permission(self, request, obj=None):
        # Only superusers can delete (for GDPR purposes)
        return request.user.is_superuser