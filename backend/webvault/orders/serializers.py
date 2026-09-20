from rest_framework import serializers
from django.utils import timezone

from marketplace.models import Website

from .encryption import decrypt_credentials
from .models import (
    Order,
    OrderItem,
    Payment,
    Transaction,
    Rental,
    InstallmentPlan,
    InstallmentPayment,
    Notification,
    BankAccount,
    Payout,
    Handover,
)


# ═════════════════════════════════════════════
# NOTIFICATIONS
# ═════════════════════════════════════════════

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'message', 'link', 'read', 'created_at']


# ═════════════════════════════════════════════
# ORDER ITEMS & ORDERS
# ═════════════════════════════════════════════

class OrderItemSerializer(serializers.ModelSerializer):
    website_name = serializers.CharField(source='website.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'website', 'website_name', 'type', 'price', 'metadata']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    buyer_username = serializers.CharField(source='buyer.username', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'buyer',
            'buyer_username',
            'status',
            'total_amount',
            'currency',
            'payment_method',
            'created_at',
            'updated_at',
            'items',
        ]
        read_only_fields = ['buyer', 'status', 'created_at', 'updated_at']


class OrderCreateSerializer(serializers.Serializer):
    website_id = serializers.IntegerField()
    type = serializers.ChoiceField(choices=['purchase', 'rental', 'installment'])
    duration_days = serializers.IntegerField(required=False, min_value=1)
    number_of_installments = serializers.IntegerField(required=False, min_value=2)

    # ─── Installment consent (required for installment purchases) ───
    installment_consent = serializers.BooleanField(required=False, default=False)

    def validate(self, data):
        # ─── Get the website ───
        try:
            website = Website.objects.get(
                id=data['website_id'],
                is_available=True,
            )
        except Website.DoesNotExist:
            raise serializers.ValidationError({
                'website_id': 'Website not available or does not exist.'
            })

        # ─── Store website for later use ───
        data['_website'] = website

        # ─── Validate prices based on type ───
        if data['type'] == 'purchase':
            if website.buy_price is None or website.buy_price <= 0:
                raise serializers.ValidationError({
                    'type': 'Purchase price not set for this website.'
                })
        elif data['type'] == 'rental':
            if website.rental_price is None or website.rental_price <= 0:
                raise serializers.ValidationError({
                    'type': 'Rental price not set for this website.'
                })
        elif data['type'] == 'installment':
            if website.installment_price is None or website.installment_price <= 0:
                raise serializers.ValidationError({
                    'type': 'Installment price not set for this website.'
                })

            # ─── Consent required for installments ───
            if not data.get('installment_consent'):
                raise serializers.ValidationError({
                    'installment_consent': (
                        'You must agree to the installment terms before '
                        'starting an installment plan.'
                    )
                })

        return data

    def create(self, validated_data):
        website = validated_data['_website']
        user = self.context['request'].user

        # ─── Determine price and metadata ───
        if validated_data['type'] == 'purchase':
            price = website.buy_price
            metadata = {}
        elif validated_data['type'] == 'rental':
            price = website.rental_price
            duration = validated_data.get('duration_days', 30)
            metadata = {'duration_days': duration}
        else:  # installment
            price = website.installment_price
            installments = validated_data.get('number_of_installments', 3)
            metadata = {
                'number_of_installments': installments,
                'consent_granted_at': timezone.now().isoformat(),
            }

        # ─── Create order ───
        order = Order.objects.create(
            buyer=user,
            status='pending',
            total_amount=price,
            currency=website.currency,
        )

        # ─── Create order item ───
        item = OrderItem.objects.create(
            order=order,
            website=website,
            type=validated_data['type'],
            price=price,
            metadata=metadata,
        )

        # ─── Rental: create Rental instance ───
        if validated_data['type'] == 'rental':
            start = timezone.now().date()
            end = start + timezone.timedelta(days=metadata['duration_days'])
            Rental.objects.create(
                order_item=item,
                start_date=start,
                end_date=end,
                duration_days=metadata['duration_days'],
                status='active',
            )

        # ─── Installment: create plan ───
        if validated_data['type'] == 'installment':
            InstallmentPlan.objects.create(
                order_item=item,
                total_amount=price,
                number_of_installments=metadata['number_of_installments'],
                frequency='monthly',
                status='active',
            )

        return order


# ═════════════════════════════════════════════
# BANK ACCOUNTS & PAYOUTS
# ═════════════════════════════════════════════

class BankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = [
            'id',
            'bank_code',
            'bank_name',
            'account_number',
            'account_name',
            'is_verified',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'bank_name',
            'account_name',
            'is_verified',
            'created_at',
            'updated_at',
        ]


class PayoutSerializer(serializers.ModelSerializer):
    seller_username = serializers.CharField(source='seller.username', read_only=True)
    approved_by_username = serializers.CharField(
        source='approved_by.username', read_only=True
    )

    class Meta:
        model = Payout
        fields = [
            'id',
            'seller',
            'seller_username',
            'amount',
            'status',
            'reference',
            'bank_account_snapshot',
            'paystack_transfer_code',
            'paystack_transfer_status',
            'approved_by',
            'approved_by_username',
            'rejection_reason',
            'notes',
            'created_at',
            'approved_at',
            'paid_at',
        ]
        read_only_fields = fields


# ═════════════════════════════════════════════
# HANDOVERS
# ═════════════════════════════════════════════

class HandoverSellerSerializer(serializers.ModelSerializer):
    """
    What the SELLER sees when viewing their handover.
    Includes credential labels but NOT decrypted values.
    """
    website_name = serializers.CharField(
        source='order_item.website.name', read_only=True
    )
    buyer_username = serializers.CharField(
        source='order_item.order.buyer.username', read_only=True
    )
    credential_labels = serializers.SerializerMethodField()

    class Meta:
        model = Handover
        fields = [
            'id',
            'order_item',
            'website_name',
            'buyer_username',
            'status',
            'delivery_files',
            'delivery_notes',
            'checklist',
            'credential_labels',
            'seller_prepared_at',
            'buyer_confirmed_at',
            'dispute_reason',
            'dispute_raised_at',
            'created_at',
            'updated_at',
        ]

    def get_credential_labels(self, obj):
        if not obj.credentials_encrypted:
            return []
        try:
            creds = decrypt_credentials(obj.credentials_encrypted)
            return [
                {'key': k, 'label': v.get('label', k)}
                for k, v in creds.items()
            ]
        except Exception:
            return []


class HandoverBuyerViewSerializer(serializers.ModelSerializer):
    """
    What the BUYER sees when reviewing the handover.
    Credential VALUES are hidden behind a separate reveal endpoint.
    """
    website_name = serializers.CharField(
        source='order_item.website.name', read_only=True
    )
    seller_username = serializers.CharField(
        source='order_item.website.owner.username', read_only=True
    )
    credential_labels = serializers.SerializerMethodField()

    class Meta:
        model = Handover
        fields = [
            'id',
            'order_item',
            'website_name',
            'seller_username',
            'status',
            'delivery_files',
            'delivery_notes',
            'checklist',
            'credential_labels',
            'seller_prepared_at',
            'buyer_confirmed_at',
            'dispute_reason',
            'dispute_raised_at',
            'reveal_count',
            'last_revealed_at',
            'created_at',
            'updated_at',
        ]

    def get_credential_labels(self, obj):
        if not obj.credentials_encrypted:
            return []
        try:
            creds = decrypt_credentials(obj.credentials_encrypted)
            return [
                {'key': k, 'label': v.get('label', k)}
                for k, v in creds.items()
            ]
        except Exception:
            return []


class HandoverAdminSerializer(serializers.ModelSerializer):
    """
    Full handover view for admin review — includes dispute details,
    order info, and both parties' usernames.
    """
    buyer_username = serializers.CharField(
        source='order_item.order.buyer.username', read_only=True
    )
    buyer_email = serializers.CharField(
        source='order_item.order.buyer.email', read_only=True
    )
    buyer_id = serializers.IntegerField(
        source='order_item.order.buyer.id', read_only=True
    )
    seller_username = serializers.CharField(
        source='order_item.website.owner.username', read_only=True
    )
    seller_email = serializers.CharField(
        source='order_item.website.owner.email', read_only=True
    )
    seller_id = serializers.IntegerField(
        source='order_item.website.owner.id', read_only=True
    )
    website_name = serializers.CharField(
        source='order_item.website.name', read_only=True
    )
    website_id = serializers.IntegerField(
        source='order_item.website.id', read_only=True
    )
    order_id = serializers.IntegerField(
        source='order_item.order.id', read_only=True
    )
    order_total = serializers.DecimalField(
        source='order_item.order.total_amount',
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    order_currency = serializers.CharField(
        source='order_item.order.currency', read_only=True
    )
    item_price = serializers.DecimalField(
        source='order_item.price',
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    item_type = serializers.CharField(
        source='order_item.type', read_only=True
    )
    resolved_by_username = serializers.CharField(
        source='resolved_by.username', read_only=True
    )
    credential_labels = serializers.SerializerMethodField()

    class Meta:
        model = Handover
        fields = [
            'id',
            'order_item',
            'order_id',
            'website_id',
            'website_name',
            'buyer_id',
            'buyer_username',
            'buyer_email',
            'seller_id',
            'seller_username',
            'seller_email',
            'item_price',
            'item_type',
            'order_total',
            'order_currency',
            'status',
            'delivery_files',
            'delivery_notes',
            'checklist',
            'credential_labels',
            'seller_prepared_at',
            'buyer_confirmed_at',
            'dispute_reason',
            'dispute_raised_at',
            'reveal_count',
            'last_revealed_at',
            'resolved_by',
            'resolved_by_username',
            'resolved_at',
            'resolution',
            'resolution_notes',
            'refund_amount',
            'admin_decision',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields

    def get_credential_labels(self, obj):
        if not obj.credentials_encrypted:
            return []
        try:
            creds = decrypt_credentials(obj.credentials_encrypted)
            return [
                {'key': k, 'label': v.get('label', k)}
                for k, v in creds.items()
            ]
        except Exception:
            return []


# ═════════════════════════════════════════════
# DISPUTE RESOLUTION
# ═════════════════════════════════════════════

class DisputeResolveSerializer(serializers.Serializer):
    """Payload for admin resolving a dispute."""
    RESOLUTION_CHOICES = [
        ('release', 'Release to Seller'),
        ('refund', 'Refund Buyer'),
    ]

    resolution = serializers.ChoiceField(choices=RESOLUTION_CHOICES)
    admin_decision = serializers.CharField(
        max_length=2000,
        help_text='Explanation sent to both parties.',
    )
    resolution_notes = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=2000,
        help_text='Internal notes (not shown to buyer/seller).',
    )
