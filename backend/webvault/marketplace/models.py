from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator


class Website(models.Model):

    CATEGORY_CHOICES = [
        ('Finance', 'Finance'),
        ('E-commerce', 'E-commerce'),
        ('Crypto', 'Crypto'),
        ('Logistics', 'Logistics'),
        ('Marketplace', 'Marketplace'),
        ('Education', 'Education'),
        ('Other', 'Other'),
    ]

    CURRENCY_CHOICES = [
    ('USD', 'US Dollar ($)'),
    ('GBP', 'British Pound (£)'),
    ('JPY', 'Japanese Yen (¥)'),
    ('NGN', 'Nigerian Naira (₦)'),
    ('ZAR', 'South African Rand (R)'),
    ]

    STATUS_CHOICES = [
        ('available', 'Available'),
        ('sold', 'Sold'),
        ('rented', 'Rented'),
        ('installment', 'On Installment'),
        ('unavailable', 'Unavailable'),
    ] 

    owner = models.ForeignKey(
        get_user_model(),
        on_delete=models.CASCADE,
        related_name='websites',
        null=True,
        blank=True
    )

    currency = models.CharField(
    max_length=3,
    choices=CURRENCY_CHOICES,
    default='USD'
    )

    name = models.CharField(
        max_length=150
    )

    slug = models.SlugField(
        unique=True,
        max_length=180
    )

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default='Other'
    )

    short_description = models.CharField(
        max_length=300,
        blank=True
    )

    description = models.TextField()

    # Website customers can visit
    live_url = models.URLField(
        blank=True,
        help_text='URL where customers can preview the live website.'
    )

    # Website thumbnail / preview image
    image = models.ImageField(
        upload_to='websites/',
        blank=True,
        null=True
    )

    buy_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    installment_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    rental_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    # Example: React, Django, PostgreSQL
    technology = models.CharField(
        max_length=500,
        blank=True,
        help_text='Separate technologies with commas.'
    )

    # Example: Authentication, Dashboard, Payments
    features = models.TextField(
        blank=True,
        help_text='Enter features separated by commas.'
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='available'
    )

    is_featured = models.BooleanField(
        default=False
    )

    is_available = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.name

    def has_paid_orders(self):
        return self.orderitem_set.filter(
        order__status__in=['paid', 'completed']
        ).exists()
    


class Review(models.Model):
    """
    A review left by a buyer for a seller after an eligible order.
    One review per order item.
    """
    order_item = models.OneToOneField(
        'orders.OrderItem',
        on_delete=models.CASCADE,
        related_name='review'
    )
    seller = models.ForeignKey(
        get_user_model(),
        on_delete=models.CASCADE,
        related_name='reviews_received'
    )
    buyer = models.ForeignKey(
        get_user_model(),
        on_delete=models.CASCADE,
        related_name='reviews_left'
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(max_length=1000, blank=True)

    # Seller can reply once
    seller_reply = models.TextField(max_length=1000, blank=True)
    seller_replied_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['seller', '-created_at']),
            models.Index(fields=['buyer', '-created_at']),
        ]

    def __str__(self):
        return f"{self.buyer.username} → {self.seller.username} ({self.rating}★)"

    def eligibility_for_order_item(self):
        """Check if this order item is eligible for a review."""
        return Review.can_review(self.order_item)

    @staticmethod
    def can_review(order_item):
        """
        Determine if the given OrderItem is eligible for a review.

        Rules:
        - Order must be paid/completed
        - No existing review for this item
        - Purchase / Installment: immediately after payment
        - Rental: 7 days after rental start
        """
        from orders.models import Rental

        order = order_item.order

        if order.status not in ['paid', 'completed']:
            return False

        # Already reviewed?
        if Review.objects.filter(order_item=order_item).exists():
            return False

        # Purchase / installment: immediately
        if order_item.type in ['purchase', 'installment']:
            return True

        # Rental: after 7 days of active rental
        if order_item.type == 'rental':
            try:
                rental = Rental.objects.get(order_item=order_item)
                days_active = (timezone.now().date() - rental.start_date).days
                return days_active >= 7
            except Rental.DoesNotExist:
                return False

        return False