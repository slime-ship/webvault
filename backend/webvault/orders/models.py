from django.db import models
from django.conf import settings
from marketplace.models import Website

class Payout(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('approved', 'Approved'),
        ('processing', 'Processing'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
        ('rejected', 'Rejected'),
    ]

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='payouts'
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    available_after = models.DateTimeField(
        null=True, blank=True,
        help_text='Earliest date seller can withdraw this earning (escrow).'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    reference = models.CharField(max_length=100, unique=True)

    # Snapshot of bank details at time of payout (immutable)
    bank_account_snapshot = models.JSONField(default=dict, blank=True)

    # Paystack data
    paystack_transfer_code = models.CharField(max_length=100, blank=True)
    paystack_transfer_status = models.CharField(max_length=50, blank=True)

    # Admin actions
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_payouts'
    )
    rejection_reason = models.TextField(blank=True)
    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payout #{self.id} - {self.seller.username} - {self.amount}"


class Notification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    message = models.CharField(max_length=255)
    link = models.URLField(blank=True, null=True)
    read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.recipient.username}: {self.message[:30]}"

class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('refunded', 'Refunded'),
    ]

    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    completed_at = models.DateTimeField(null=True, blank=True)   # ← ADD
    payment_method = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order #{self.id} - {self.buyer.username}"

class OrderItem(models.Model):
    TYPE_CHOICES = [
        ('purchase', 'Purchase'),
        ('rental', 'Rental'),
        ('installment', 'Installment'),
    ]

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    website = models.ForeignKey(Website, on_delete=models.CASCADE)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    price = models.DecimalField(max_digits=12, decimal_places=2)  # snapshot
    metadata = models.JSONField(default=dict, blank=True)  # rental duration, installment terms

    def __str__(self):
        return f"{self.get_type_display()} of {self.website.name}"

class Payment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('success', 'Success'),
        ('failed', 'Failed'),
    ]

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    gateway = models.CharField(max_length=50)  # e.g., 'paystack'
    reference = models.CharField(max_length=100, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    webhook_received = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Transaction(models.Model):
    TYPE_CHOICES = [
        ('credit', 'Credit'),
        ('debit', 'Debit'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='transactions')
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.CharField(max_length=255)
    reference = models.CharField(max_length=100, blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

class Rental(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('cancelled', 'Cancelled'),
    ]

    order_item = models.OneToOneField(OrderItem, on_delete=models.CASCADE, related_name='rental')
    start_date = models.DateField()
    end_date = models.DateField()
    duration_days = models.IntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')

class InstallmentPlan(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('defaulted', 'Defaulted'),
        ('cancelled', 'Cancelled'),
    ]

    order_item = models.OneToOneField(OrderItem, on_delete=models.CASCADE, related_name='installment_plan')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    deposit_paid = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    number_of_installments = models.IntegerField()
    frequency = models.CharField(max_length=20, default='monthly')  # monthly, weekly
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')

class InstallmentPayment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('overdue', 'Overdue'),
    ]

    plan = models.ForeignKey(InstallmentPlan, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    due_date = models.DateField()
    paid_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')


class BankAccount(models.Model):
    seller = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='bank_account'
    )
    bank_code = models.CharField(max_length=20)
    bank_name = models.CharField(max_length=100)
    account_number = models.CharField(max_length=20)
    account_name = models.CharField(max_length=150)
    recipient_code = models.CharField(max_length=100, blank=True)  # Paystack recipient
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.seller.username} - {self.bank_name} - {self.account_number}"

class Handover(models.Model):
    """
    Structured delivery of a website/product from seller to buyer.
    Created automatically when an OrderItem is paid.
    """
    STATUS_CHOICES = [
        ('pending', 'Awaiting Seller'),
        ('prepared', 'Awaiting Buyer Confirmation'),
        ('completed', 'Completed'),
        ('disputed', 'Disputed'),
        ('cancelled', 'Cancelled'),
    ]

    order_item = models.OneToOneField(
        OrderItem,
        on_delete=models.CASCADE,
        related_name='handover',
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
    )

    # ─── Delivery payload ───
    delivery_files = models.JSONField(
        default=list,
        blank=True,
        help_text='List of {name, url, size} dicts pointing to Supabase files.',
    )
    delivery_notes = models.TextField(
        blank=True,
        help_text='Freeform instructions for the buyer.',
    )
    credentials_encrypted = models.TextField(
        blank=True,
        help_text='Fernet-encrypted JSON of credential entries.',
    )
    checklist = models.JSONField(
        default=dict,
        blank=True,
        help_text='{item_key: bool} — tracks handover completeness.',
    )

    # ─── Timeline ───
    seller_prepared_at = models.DateTimeField(null=True, blank=True)
    buyer_confirmed_at = models.DateTimeField(null=True, blank=True)
    # ─── Admin resolution ───
    RESOLUTION_CHOICES = [
        ('release', 'Released to Seller'),
        ('refund', 'Refunded to Buyer'),
        ('split', 'Partial Refund + Release'),
    ]

    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='resolved_handovers',
    )
    resolved_at = models.DateTimeField(null=True, blank=True)
    resolution = models.CharField(
        max_length=20,
        choices=RESOLUTION_CHOICES,
        blank=True,
    )
    resolution_notes = models.TextField(blank=True)
    refund_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Amount refunded to buyer (for split resolutions).',
    )
    admin_decision = models.TextField(
        blank=True,
        help_text='Explanation sent to both buyer and seller.',
    )
    # ─── Dispute ───
    dispute_reason = models.TextField(blank=True)
    dispute_raised_at = models.DateTimeField(null=True, blank=True)

    # ─── Credential reveal tracking ───
    reveal_count = models.PositiveIntegerField(default=0)
    last_revealed_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Handover for OrderItem #{self.order_item_id} — {self.status}"

    # ─── Convenience properties ───
    @property
    def seller(self):
        return self.order_item.website.owner

    @property
    def buyer(self):
        return self.order_item.order.buyer

    @property
    def is_completed(self):
        return self.status == 'complete'

class InstallmentDefault(models.Model):
    """
    Tracks the default → grace → suspension → termination lifecycle
    for an installment plan.
    """
    STATUS_CHOICES = [
        ('overdue', 'Payment Overdue'),
        ('grace_period', 'In Grace Period'),
        ('grace_expired', 'Grace Period Expired'),
        ('suspended', 'Access Suspended'),
        ('terminated', 'Terminated'),
        ('resolved', 'Resolved — Buyer Paid'),
    ]

    plan = models.OneToOneField(
        InstallmentPlan,
        on_delete=models.CASCADE,
        related_name='default_case',
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='overdue',
    )

    # ─── Timeline ───
    overdue_since = models.DateTimeField()
    grace_expires_at = models.DateTimeField()
    suspended_at = models.DateTimeField(null=True, blank=True)
    restoration_deadline = models.DateTimeField(null=True, blank=True)
    terminated_at = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    # ─── Kill switch ───
    suspended_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='suspensions_issued',
    )
    suspension_reason = models.TextField(blank=True)

    # ─── Final accounting ───
    total_paid_at_termination = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
    )
    refund_issued = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
    )
    refund_reason = models.TextField(blank=True)

    # ─── Notification tracking ───
    buyer_notified_at = models.DateTimeField(null=True, blank=True)
    seller_notified_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Default case for Plan #{self.plan_id} — {self.status}"
