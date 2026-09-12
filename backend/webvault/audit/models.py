from django.conf import settings
from django.db import models


class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('create', 'Create'),
        ('update', 'Update'),
        ('delete', 'Delete'),
        ('login', 'Login'),
        ('logout', 'Logout'),
        ('payment_init', 'Payment Initiated'),
        ('payment_success', 'Payment Success'),
        ('payment_failed', 'Payment Failed'),
        ('status_change', 'Status Change'),
        ('suspend', 'Suspend'),
        ('activate', 'Activate'),
        ('promote', 'Promote to Staff'),
        ('demote', 'Remove Staff'),
        ('feature', 'Feature Listing'),
        ('unfeature', 'Unfeature Listing'),
        ('other', 'Other'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    action = models.CharField(max_length=30, choices=ACTION_CHOICES)
    object_type = models.CharField(max_length=50, blank=True)  # 'Website', 'Order', etc.
    object_id = models.IntegerField(null=True, blank=True)
    description = models.CharField(max_length=255, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=255, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['-timestamp']),
            models.Index(fields=['user', '-timestamp']),
            models.Index(fields=['object_type', 'object_id']),
            models.Index(fields=['action']),
        ]

    def __str__(self):
        return f"[{self.timestamp:%Y-%m-%d %H:%M}] {self.user} {self.action} {self.object_type}#{self.object_id}"