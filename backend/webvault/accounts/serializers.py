from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()
from django.contrib.auth.password_validation import validate_password


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=10,
        validators=[validate_password],   # ← Runs all validators
    )
    role = serializers.ChoiceField(
        choices=['buyer', 'seller', 'both'],
        write_only=True,
        required=True,
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'role']

    def create(self, validated_data):
        # ... unchanged
        role = validated_data.pop('role')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            # Set default flags
            is_buyer=False,
            is_seller=False,
        )
        # Set flags based on role
        if role in ['buyer', 'both']:
            user.is_buyer = True
        if role in ['seller', 'both']:
            user.is_seller = True
        user.save()
        return user