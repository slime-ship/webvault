from .models import AuditLog


def get_client_ip(request):
    """Extract client IP, considering proxies."""
    x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded:
        return x_forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def log_action(
    request=None,
    user=None,
    action='other',
    obj=None,
    object_type='',
    object_id=None,
    description='',
    metadata=None,
):
    """
    Record an audit log entry.

    Usage:
        log_action(request=request, action='create', obj=website,
                   description='Created new listing')
    """
    # Resolve user
    if user is None and request is not None:
        if hasattr(request, 'user') and request.user.is_authenticated:
            user = request.user

    # Resolve object info from obj if provided
    if obj is not None:
        object_type = object_type or obj.__class__.__name__
        object_id = object_id or getattr(obj, 'id', None)

    ip = get_client_ip(request) if request else None
    user_agent = request.META.get('HTTP_USER_AGENT', '')[:255] if request else ''

    return AuditLog.objects.create(
        user=user,
        action=action,
        object_type=object_type,
        object_id=object_id,
        description=description[:255],
        metadata=metadata or {},
        ip_address=ip,
        user_agent=user_agent,
    )