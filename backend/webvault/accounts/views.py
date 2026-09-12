from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAdminUser,
)
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from .throttles import LoginRateThrottle
from audit.utils import log_action
from .serializers import RegisterSerializer
from .throttles import RegisterRateThrottle
User = get_user_model()


# ----------------------------------------------------------------------
# CUSTOM LOGIN (with audit logging)
# ----------------------------------------------------------------------

class LoggedTokenObtainPairView(TokenObtainPairView):
    throttle_classes = [LoginRateThrottle]
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)

        if response.status_code == 200:
            username = request.data.get('username')
            try:
                user = User.objects.get(username=username)
                log_action(
                    request=request,
                    user=user,
                    action='login',
                    description=f"{username} logged in",
                )
            except User.DoesNotExist:
                pass

        return response


# ----------------------------------------------------------------------
# AUTH — Register + Me
# ----------------------------------------------------------------------

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    throttle_classes = [RegisterRateThrottle]

    def perform_create(self, serializer):
        user = serializer.save()
        log_action(
            request=self.request,
            user=user,
            action='create',
            obj=user,
            object_type='User',
            description=f"New user registered: {user.username}",
            metadata={
                'is_buyer': user.is_buyer,
                'is_seller': user.is_seller,
            },
        )


class UserMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_buyer': user.is_buyer,
            'is_seller': user.is_seller,
            'is_staff': user.is_staff,
            'is_active': user.is_active,
            'date_joined': user.date_joined,
            'bio': user.bio,
            'location': user.location,
            'website': user.website,
        })

    def patch(self, request):
        user = request.user

        allowed = ['username', 'email', 'bio', 'location', 'website']
        for field in allowed:
            if field in request.data:
                setattr(user, field, request.data[field])

        user.save()
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'bio': user.bio,
            'location': user.location,
            'website': user.website,
        })


# ----------------------------------------------------------------------
# ADMIN — USER MANAGEMENT
# ----------------------------------------------------------------------

class AdminUserListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = User.objects.all().order_by('-date_joined')

        # Search
        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(username__icontains=search) |
                Q(email__icontains=search)
            )

        # Role filter
        role = request.query_params.get('role', '').strip()
        if role == 'seller':
            qs = qs.filter(is_seller=True)
        elif role == 'buyer':
            qs = qs.filter(is_buyer=True)
        elif role == 'staff':
            qs = qs.filter(is_staff=True)

        # Active filter
        active = request.query_params.get('active', '').strip()
        if active == 'true':
            qs = qs.filter(is_active=True)
        elif active == 'false':
            qs = qs.filter(is_active=False)

        data = [
            {
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'is_buyer': u.is_buyer,
                'is_seller': u.is_seller,
                'is_staff': u.is_staff,
                'is_active': u.is_active,
                'date_joined': u.date_joined,
                'last_login': u.last_login,
            }
            for u in qs
        ]
        return Response(data)


class AdminUserToggleActiveView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)

        if user == request.user:
            return Response(
                {'error': "You cannot deactivate your own account."},
                status=400
            )

        # Toggle status
        was_active = user.is_active
        user.is_active = not user.is_active
        user.save()

        # Audit log
        log_action(
            request=request,
            action='activate' if user.is_active else 'suspend',
            obj=user,
            object_type='User',
            description=(
                f"{'Activated' if user.is_active else 'Suspended'} user "
                f"'{user.username}'"
            ),
            metadata={
                'target_user_id': user.id,
                'target_username': user.username,
                'previous_state': was_active,
                'new_state': user.is_active,
            },
        )

        return Response({'is_active': user.is_active})


class AdminUserToggleStaffView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)

        if user == request.user:
            return Response(
                {'error': "You cannot change your own staff status."},
                status=400
            )

        # Toggle staff status
        was_staff = user.is_staff
        user.is_staff = not user.is_staff
        user.save()

        # Audit log
        log_action(
            request=request,
            action='promote' if user.is_staff else 'demote',
            obj=user,
            object_type='User',
            description=(
                f"{'Promoted' if user.is_staff else 'Demoted'} user "
                f"'{user.username}' "
                f"({'granted' if user.is_staff else 'revoked'} staff access)"
            ),
            metadata={
                'target_user_id': user.id,
                'target_username': user.username,
                'previous_state': was_staff,
                'new_state': user.is_staff,
            },
        )

        return Response({'is_staff': user.is_staff})