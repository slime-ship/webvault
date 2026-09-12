from rest_framework import serializers
from django.utils import timezone
from .models import Order, OrderItem, Payment, Transaction, Rental, InstallmentPlan, InstallmentPayment
from marketplace.models import Website  # ← Import Website model
from .models import Notification
from .models import BankAccount, Payout



class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'message', 'link', 'read', 'created_at']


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

    def validate(self, data):
        # Get the website
        try:
            website = Website.objects.get(
                id=data['website_id'], 
                is_available=True
            )
        except Website.DoesNotExist:
            raise serializers.ValidationError({
                "website_id": "Website not available or does not exist."
            })

        # Store website in validated data for later use
        data['_website'] = website

        # Validate prices based on type
        if data['type'] == 'purchase':
            if website.buy_price is None or website.buy_price <= 0:
                raise serializers.ValidationError({
                    "type": "Purchase price not set for this website."
                })
        elif data['type'] == 'rental':
            if website.rental_price is None or website.rental_price <= 0:
                raise serializers.ValidationError({
                    "type": "Rental price not set for this website."
                })
        elif data['type'] == 'installment':
            if website.installment_price is None or website.installment_price <= 0:
                raise serializers.ValidationError({
                    "type": "Installment price not set for this website."
                })

        return data

    def create(self, validated_data):
        website = validated_data['_website']
        user = self.context['request'].user

        # Determine price and metadata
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
            metadata = {'number_of_installments': installments}

        # Create order
        order = Order.objects.create(
            buyer=user,
            status='pending',
            total_amount=price,
            currency=website.currency,
        )

        # Create order item
        item = OrderItem.objects.create(
            order=order,
            website=website,
            type=validated_data['type'],
            price=price,
            metadata=metadata
        )

        # If rental, create rental instance
        if validated_data['type'] == 'rental':
            start = timezone.now().date()
            end = start + timezone.timedelta(days=metadata['duration_days'])
            Rental.objects.create(
                order_item=item,
                start_date=start,
                end_date=end,
                duration_days=metadata['duration_days'],
                status='active'
            )

        # If installment, create installment plan
        if validated_data['type'] == 'installment':
            InstallmentPlan.objects.create(
                order_item=item,
                total_amount=price,
                number_of_installments=metadata['number_of_installments'],
                frequency='monthly',
                status='active'
            )

        return order


class BankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = [
            'id', 'bank_code', 'bank_name', 'account_number',
            'account_name', 'is_verified', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'bank_name', 'account_name', 'is_verified', 'created_at', 'updated_at']


class PayoutSerializer(serializers.ModelSerializer):
    seller_username = serializers.CharField(source='seller.username', read_only=True)
    approved_by_username = serializers.CharField(source='approved_by.username', read_only=True)

    class Meta:
        model = Payout
        fields = [
            'id', 'seller', 'seller_username', 'amount', 'status', 'reference',
            'bank_account_snapshot', 'paystack_transfer_code', 'paystack_transfer_status',
            'approved_by', 'approved_by_username', 'rejection_reason', 'notes',
            'created_at', 'approved_at', 'paid_at',
        ]
        read_only_fields = fields