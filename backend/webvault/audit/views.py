from rest_framework.views import APIView
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.utils.dateparse import parse_date

from .models import AuditLog

User = get_user_model()


class AuditLogListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = AuditLog.objects.select_related('user').order_by('-timestamp')

        # ─────────────────────────────────────────────
        # FILTERS
        # ─────────────────────────────────────────────

        # Search (username, description)
        search = request.query_params.get('search', '').strip()
        if search:
            from django.db.models import Q
            qs = qs.filter(
                Q(user__username__icontains=search) |
                Q(description__icontains=search) |
                Q(object_type__icontains=search)
            )

        # Action
        action = request.query_params.get('action', '').strip()
        if action:
            qs = qs.filter(action=action)

        # Object type
        object_type = request.query_params.get('object_type', '').strip()
        if object_type:
            qs = qs.filter(object_type=object_type)

        # User
        user_id = request.query_params.get('user_id', '').strip()
        if user_id.isdigit():
            qs = qs.filter(user_id=int(user_id))

        # Date range
        start = request.query_params.get('start', '').strip()
        end = request.query_params.get('end', '').strip()
        if start:
            d = parse_date(start)
            if d:
                qs = qs.filter(timestamp__date__gte=d)
        if end:
            d = parse_date(end)
            if d:
                qs = qs.filter(timestamp__date__lte=d)

        # ─────────────────────────────────────────────
        # PAGINATION
        # ─────────────────────────────────────────────
        try:
            page = int(request.query_params.get('page', 1))
            page_size = min(int(request.query_params.get('page_size', 50)), 200)
        except ValueError:
            page, page_size = 1, 50

        total = qs.count()
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size

        logs = qs[start_idx:end_idx]

        data = [
            {
                'id': log.id,
                'timestamp': log.timestamp,
                'user_id': log.user.id if log.user else None,
                'username': log.user.username if log.user else 'System',
                'action': log.action,
                'action_display': log.get_action_display(),
                'object_type': log.object_type,
                'object_id': log.object_id,
                'description': log.description,
                'metadata': log.metadata,
                'ip_address': log.ip_address,
            }
            for log in logs
        ]

        return Response({
            'total': total,
            'page': page,
            'page_size': page_size,
            'results': data,
        })


class AuditLogFilterOptionsView(APIView):
    """Returns distinct actions and object types for filter dropdowns."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        actions = list(
            AuditLog.objects.values_list('action', flat=True)
            .distinct()
            .order_by('action')
        )
        object_types = list(
            AuditLog.objects.exclude(object_type='')
            .values_list('object_type', flat=True)
            .distinct()
            .order_by('object_type')
        )
        return Response({
            'actions': actions,
            'object_types': object_types,
        })