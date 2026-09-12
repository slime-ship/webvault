from rest_framework import serializers

from .models import Website, Review
from .validators import validate_image
from orders.models import OrderItem


# --------------------------------------------------------------------------
# WEBSITE
# --------------------------------------------------------------------------

class WebsiteSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(
        required=False,
        allow_null=True,
        validators=[validate_image],
    )

    # Expose seller info so the frontend can link to the seller profile
    owner_username = serializers.CharField(
        source='owner.username', read_only=True
    )
    owner_id = serializers.IntegerField(
        source='owner.id', read_only=True
    )

    class Meta:
        model = Website

        fields = [
            'id',
            'owner',
            'owner_id',
            'owner_username',
            'name',
            'slug',
            'category',
            'short_description',
            'description',
            'live_url',
            'image',
            'currency',
            'buy_price',
            'installment_price',
            'rental_price',
            'technology',
            'features',
            'status',
            'is_featured',
            'is_available',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'owner',
            'owner_id',
            'owner_username',
            'created_at',
            'updated_at',
        ]


# --------------------------------------------------------------------------
# REVIEW — READ
# --------------------------------------------------------------------------

class ReviewSerializer(serializers.ModelSerializer):
    buyer_username = serializers.CharField(
        source='buyer.username', read_only=True
    )
    seller_username = serializers.CharField(
        source='seller.username', read_only=True
    )
    website_name = serializers.CharField(
        source='order_item.website.name', read_only=True
    )
    website_id = serializers.IntegerField(
        source='order_item.website.id', read_only=True
    )

    class Meta:
        model = Review
        fields = [
            'id',
            'order_item',
            'buyer_username',
            'seller_username',
            'website_name',
            'website_id',
            'rating',
            'comment',
            'seller_reply',
            'seller_replied_at',
            'created_at',
        ]
        read_only_fields = fields


# --------------------------------------------------------------------------
# REVIEW — CREATE
# --------------------------------------------------------------------------

class ReviewCreateSerializer(serializers.Serializer):
    order_item_id = serializers.IntegerField()
    rating = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=1000,
    )

    def validate(self, data):
        try:
            item = OrderItem.objects.get(id=data['order_item_id'])
        except OrderItem.DoesNotExist:
            raise serializers.ValidationError({
                'order_item_id': 'Order item not found.'
            })

        # Buyer-only check
        if item.order.buyer != self.context['request'].user:
            raise serializers.ValidationError({
                'error': 'You can only review your own orders.'
            })

        # Eligibility (uses model's can_review logic)
        if not Review.can_review(item):
            raise serializers.ValidationError({
                'error': 'This order is not eligible for a review yet.'
            })

        # Stash item for use in create()
        data['_item'] = item
        return data

    def create(self, validated_data):
        item = validated_data['_item']
        return Review.objects.create(
            order_item=item,
            seller=item.website.owner,
            buyer=self.context['request'].user,
            rating=validated_data['rating'],
            comment=validated_data.get('comment', '').strip(),
        )