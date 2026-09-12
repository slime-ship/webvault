from django.contrib import admin
from django.contrib.auth import get_user_model

User = get_user_model()


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'username',
        'email',
        'is_buyer',
        'is_seller',
        'is_staff',
        'is_active',
        'date_joined',
    )
    list_filter = (
        'is_buyer',
        'is_seller',
        'is_staff',
        'is_active',
    )
    search_fields = (
        'username',
        'email',
    )
    ordering = ('-date_joined',)