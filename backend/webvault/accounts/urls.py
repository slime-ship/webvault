from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import *

urlpatterns = [
    # ...
    path('login/', LoggedTokenObtainPairView.as_view(), name='login'),
    path(
        'register/',
        RegisterView.as_view(),
        name='register'
    ),

    path(
        'login/',
        TokenObtainPairView.as_view(),
        name='login'
    ),

    path(
        'refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),

    # 👇 NEW – get current user info (role flags, etc.)
    path(
        'me/',
        UserMeView.as_view(),
        name='user-me'
    ),

    path('admin/users/', AdminUserListView.as_view(), name='admin-users'),
    path('admin/users/<int:pk>/toggle-active/', AdminUserToggleActiveView.as_view(), name='admin-user-toggle-active'),
    path('admin/users/<int:pk>/toggle-staff/', AdminUserToggleStaffView.as_view(), name='admin-user-toggle-staff'),
]