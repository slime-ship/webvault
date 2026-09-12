from django.urls import path
from .views import AuditLogListView, AuditLogFilterOptionsView

urlpatterns = [
    path('admin/audit-logs/', AuditLogListView.as_view(), name='admin-audit-logs'),
    path('admin/audit-logs/filters/', AuditLogFilterOptionsView.as_view(), name='admin-audit-filters'),
]