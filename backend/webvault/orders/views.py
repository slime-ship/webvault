from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from decimal import Decimal
from django.db.models import Sum, Count, F, Q
from .models import Payout
from .models import Notification
from .models import Order, OrderItem, Rental, InstallmentPlan, InstallmentPayment
from .serializers import *
from marketplace.models import Website
from .utils import get_live_usd_to_ngn_rate
from marketplace.serializers import WebsiteSerializer  # <-- ADD IMPORT
# orders/views.py
import json
import hashlib
import hmac
import requests
from django.conf import settings
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.db import transaction
from rest_framework.permissions import IsAdminUser
from django.contrib.auth import get_user_model
from audit.utils import log_action
from accounts.throttles import PaymentRateThrottle, OrderRateThrottle
from rest_framework.decorators import throttle_classes
import uuid
from decimal import Decimal
from datetime import datetime, timedelta
from django.utils import timezone
from .models import *
from .utils import * 
from django.utils import timezone
from datetime import timedelta
from .encryption import *
User = get_user_model()
# ----------------------------------------------------------------------
# ORDER CREATION
# ----------------------------------------------------------------------

class OrderCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderCreateSerializer
    throttle_classes = [OrderRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()

        # ─────────────────────────────────────────────
        # NOTIFY SELLERS
        # ─────────────────────────────────────────────
        for item in order.items.all():
            seller = item.website.owner
            if seller and seller != request.user:
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"New order #{order.id} for your website "
                        f"'{item.website.name}' ({item.get_type_display()})"
                    ),
                    link=f"/orders/{order.id}/",
                )

        # ─────────────────────────────────────────────
        # AUDIT LOG
        # ─────────────────────────────────────────────
        first_item = order.items.first()
        log_action(
            request=request,
            action='create',
            obj=order,
            object_type='Order',
            description=(
                f"Order #{order.id} created "
                f"({first_item.get_type_display() if first_item else 'unknown'})"
            ),
            metadata={
                'order_id': order.id,
                'total_amount': float(order.total_amount),
                'currency': order.currency,
                'items': [
                    {
                        'website_id': item.website.id,
                        'website_name': item.website.name,
                        'seller_id': item.website.owner.id if item.website.owner else None,
                        'seller_username': item.website.owner.username if item.website.owner else None,
                        'type': item.type,
                        'price': float(item.price),
                    }
                    for item in order.items.all()
                ],
            },
        )

        output_serializer = OrderSerializer(order)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

# ----------------------------------------------------------------------
# ORDER LIST & DETAIL (for buyer)
# ----------------------------------------------------------------------

class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(buyer=self.request.user).order_by('-created_at')

class OrderDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        # Buyer sees their own orders OR seller sees orders for their websites
        return Order.objects.filter(
            Q(buyer=user) | Q(items__website__owner=user)
        ).distinct()


# ----------------------------------------------------------------------
# BUYER DASHBOARD STATS
# ----------------------------------------------------------------------

class BuyerDashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        # Purchases: orders with status paid/completed and item type purchase
        purchases = Order.objects.filter(
            buyer=user,
            status__in=['paid', 'completed'],
            items__type='purchase'
        ).distinct()

        # Active rentals
        active_rentals = Rental.objects.filter(
            order_item__order__buyer=user,
            status='active',
            end_date__gte=timezone.now().date()
        )

        # Active installments
        active_installments = InstallmentPlan.objects.filter(
            order_item__order__buyer=user,
            status='active'
        )

        total_spent = purchases.aggregate(total=Sum('total_amount'))['total'] or 0

        stats = {
            'total_purchases': purchases.count(),
            'total_spent': total_spent,
            'active_rentals': active_rentals.count(),
            'active_installments': active_installments.count(),
            'total_orders': Order.objects.filter(buyer=user).count(),
        }

        return Response(stats)


# ----------------------------------------------------------------------
# BUYER PURCHASES (websites owned)
# ----------------------------------------------------------------------

class BuyerPurchasesView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Correct reverse lookup: Website -> OrderItem -> Order
        return Website.objects.filter(
            orderitem__order__buyer=self.request.user,
            orderitem__order__status__in=['paid', 'completed'],
            orderitem__type='purchase'
        ).distinct()

    # We need a serializer to return Website data, but we can reuse the existing one.
    # For simplicity, we'll override list to return raw data.
    # But better: create a simple serializer or use a manual response.
    # Let's just use the existing WebsiteSerializer (import from marketplace)
    # We'll do that below.


class BuyerPurchasesView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WebsiteSerializer  # Use existing serializer

    def get_queryset(self):
        return Website.objects.filter(
            orderitem__order__buyer=self.request.user,
            orderitem__order__status__in=['paid', 'completed'],
            orderitem__type='purchase'
        ).distinct()


# ----------------------------------------------------------------------
# BUYER RENTALS
# ----------------------------------------------------------------------

class BuyerRentalsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        rentals = Rental.objects.filter(
            order_item__order__buyer=request.user,
            status='active',
            end_date__gte=timezone.now().date()
        ).select_related('order_item__website')

        data = []
        for rental in rentals:
            website = rental.order_item.website
            data.append({
                'id': rental.id,
                'website_name': website.name,
                'website_id': website.id,
                'start_date': rental.start_date,
                'end_date': rental.end_date,
                'duration_days': rental.duration_days,
                'status': rental.status,
                'price': rental.order_item.price,
                'currency': rental.order_item.order.currency,
            })
        return Response(data)


# ----------------------------------------------------------------------
# BUYER INSTALLMENTS
# ----------------------------------------------------------------------

class BuyerInstallmentsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        plans = InstallmentPlan.objects.filter(
            order_item__order__buyer=request.user,
            status='active'
        ).select_related('order_item__website', 'order_item__order')

        data = []
        for plan in plans:
            website = plan.order_item.website
            order = plan.order_item.order

            total_paid = plan.payments.filter(status='paid').aggregate(
                total=Sum('amount')
            )['total'] or 0

            progress = (
                int((total_paid / plan.total_amount) * 100)
                if plan.total_amount > 0 else 0
            )

            data.append({
                'id': plan.id,
                'order_id': order.id,                # ← NEW
                'order_status': order.status,        # ← NEW
                'website_name': website.name,
                'website_id': website.id,
                'total_amount': plan.total_amount,
                'number_of_installments': plan.number_of_installments,
                'frequency': plan.frequency,
                'status': plan.status,
                'deposit_paid': plan.deposit_paid,
                'total_paid': total_paid,
                'progress': progress,
                'currency': order.currency,
            })

        return Response(data)

# ----------------------------------------------------------------------
# BUYER ORDER HISTORY
# ----------------------------------------------------------------------

class BuyerOrdersView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(
            buyer=self.request.user
        ).order_by('-created_at')

# ----------------------------------------------------------------------
# SELLER EARNINGS DASHBOARD
# ----------------------------------------------------------------------

class SellerEarningsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        commission_rate = Decimal(str(settings.PLATFORM_COMMISSION_RATE))

        # All paid orders where this user is the seller
        paid_items = OrderItem.objects.filter(
            website__owner=user,
            order__status__in=['paid', 'completed']
        ).select_related('order', 'website')

        # ─────────────────────────────────────────────
        # AGGREGATES
        # ─────────────────────────────────────────────
        total_gross = Decimal('0.00')

        for item in paid_items:
            total_gross += Decimal(str(item.price))

        total_commission = (total_gross * commission_rate).quantize(Decimal('0.01'))
        total_net = total_gross - total_commission

        # ─────────────────────────────────────────────
        # PAYOUTS
        # ─────────────────────────────────────────────
        paid_payouts = Payout.objects.filter(
            seller=user, status='paid'
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        pending_payouts = Payout.objects.filter(
            seller=user, status__in=['pending', 'processing']
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        # Available balance = net earnings − everything already paid out
        available_balance = total_net - paid_payouts

        # ─────────────────────────────────────────────
        # BY-LISTING BREAKDOWN
        # ─────────────────────────────────────────────
        by_listing = {}
        for item in paid_items:
            key = item.website.id
            if key not in by_listing:
                by_listing[key] = {
                    'website_id': item.website.id,
                    'website_name': item.website.name,
                    'sales_count': 0,
                    'gross': Decimal('0.00'),
                    'currency': item.order.currency,
                }
            by_listing[key]['sales_count'] += 1
            by_listing[key]['gross'] += Decimal(str(item.price))

        by_listing_list = []
        for entry in by_listing.values():
            gross = entry['gross']
            commission = (gross * commission_rate).quantize(Decimal('0.01'))
            net = gross - commission
            by_listing_list.append({
                'website_id': entry['website_id'],
                'website_name': entry['website_name'],
                'sales_count': entry['sales_count'],
                'gross': float(gross),
                'commission': float(commission),
                'net': float(net),
                'currency': entry['currency'],
            })

        # Sort by net descending
        by_listing_list.sort(key=lambda x: x['net'], reverse=True)

        # ─────────────────────────────────────────────
        # RECENT TRANSACTIONS
        # ─────────────────────────────────────────────
        recent_transactions = []
        for item in paid_items.order_by('-order__created_at')[:20]:
            gross = Decimal(str(item.price))
            commission = (gross * commission_rate).quantize(Decimal('0.01'))
            net = gross - commission

            recent_transactions.append({
                'order_id': item.order.id,
                'website_id': item.website.id,
                'website_name': item.website.name,
                'type': item.type,
                'gross': float(gross),
                'commission': float(commission),
                'net': float(net),
                'currency': item.order.currency,
                'paid_at': item.order.updated_at,
            })

        return Response({
            'total_gross': float(total_gross),
            'total_commission': float(total_commission),
            'total_net': float(total_net),
            'available_balance': float(available_balance),
            'paid_payouts': float(paid_payouts),
            'pending_payouts': float(pending_payouts),
            'total_sales': paid_items.count(),
            'commission_rate': float(commission_rate),
            'by_listing': by_listing_list,
            'recent_transactions': recent_transactions,
        })


# ----------------------------------------------------------------------
# SELLER PAYOUT HISTORY
# ----------------------------------------------------------------------

class SellerPayoutListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        payouts = Payout.objects.filter(seller=request.user).order_by('-created_at')

        data = [
            {
                'id': p.id,
                'amount': float(p.amount),
                'status': p.status,
                'reference': p.reference,
                'notes': p.notes,
                'created_at': p.created_at,
                'paid_at': p.paid_at,
            }
            for p in payouts
        ]
        return Response(data)

class SellerNotificationListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(
            recipient=self.request.user
        ).order_by('-created_at')

class SellerNotificationMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            notification = Notification.objects.get(pk=pk, recipient=request.user)
            notification.read = True
            notification.save()
            return Response({'status': 'marked as read'})
        except Notification.DoesNotExist:
            return Response({'error': 'Notification not found'}, status=404)

# Also add a bulk mark-as-read if needed

# ----------------------------------------------------------------------
# PAYSTACK PAYMENT INITIALIZATION
# ----------------------------------------------------------------------
# ----------------------------------------------------------------------
# PAYSTACK PAYMENT INITIALIZATION
# ----------------------------------------------------------------------

# ----------------------------------------------------------------------
# PAYSTACK WEBHOOK
# ----------------------------------------------------------------------
# Public endpoint that Paystack POSTs to whenever a payment event happens.
# We verify the signature, then process the payment idempotently.
# ----------------------------------------------------------------------
@csrf_exempt
@require_POST
def paystack_webhook(request):
    """
    Handle Paystack webhook events.

    Supports:
    - charge.success    → mark order as paid (buyer → seller)
    - transfer.success  → mark payout as paid (WebVault → seller)
    - transfer.failed   → mark payout as failed
    - transfer.reversed → mark payout as reversed
    """
    # ─────────────────────────────────────────────
    # 1. VERIFY SIGNATURE
    # ─────────────────────────────────────────────
    paystack_secret = settings.PAYSTACK_PRIVATE_KEY

    if not paystack_secret:
        return HttpResponse('Webhook secret not configured', status=500)

    signature = request.headers.get('x-paystack-signature', '')

    if not signature:
        return HttpResponse('Missing signature', status=400)

    expected_signature = hmac.new(
        key=paystack_secret.encode('utf-8'),
        msg=request.body,
        digestmod=hashlib.sha512,
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, signature):
        return HttpResponse('Invalid signature', status=400)

    # ─────────────────────────────────────────────
    # 2. PARSE PAYLOAD
    # ─────────────────────────────────────────────
    try:
        payload = json.loads(request.body)
    except json.JSONDecodeError:
        return HttpResponse('Invalid JSON', status=400)

    event = payload.get('event')
    data = payload.get('data', {})

    # ─────────────────────────────────────────────
    # 3. ROUTE BY EVENT TYPE
    # ─────────────────────────────────────────────
    if event == 'charge.success':
        return _handle_charge_success(data)

    if event in ('transfer.success', 'transfer.failed', 'transfer.reversed'):
        return _handle_transfer_event(event, data)

    # Ignore everything else
    return HttpResponse('Event ignored', status=200)


# ----------------------------------------------------------------------
# HANDLER: charge.success  (buyer pays for an order)
# ----------------------------------------------------------------------

def _handle_charge_success(data):
    reference = data.get('reference')
    if not reference:
        return HttpResponse('Missing reference', status=400)

    try:
        payment = Payment.objects.select_related('order').get(reference=reference)
    except Payment.DoesNotExist:
        return HttpResponse('Payment not found', status=404)

    # Idempotency: already processed
    if payment.webhook_received and payment.status == 'success':
        return HttpResponse('Already processed', status=200)

    with transaction.atomic():
        if data.get('status') != 'success':
            payment.webhook_received = True
            payment.status = 'failed'
            payment.save(update_fields=['webhook_received', 'status'])
            return HttpResponse('Payment failed', status=200)

        # Verify amount (kobo)
        amount_paid_kobo = data.get('amount', 0)
        expected_kobo = int(round(float(payment.amount) * 100))

        if amount_paid_kobo != expected_kobo:
            print(
                f"[WEBHOOK] Amount mismatch for {reference}: "
                f"paid={amount_paid_kobo} expected={expected_kobo}"
            )
            payment.webhook_received = True
            payment.save(update_fields=['webhook_received'])
            return HttpResponse('Amount mismatch', status=200)

        # Mark payment & order as paid
        payment.status = 'success'
        payment.webhook_received = True
        payment.save(update_fields=['status', 'webhook_received'])

        order = payment.order
        order.status = 'paid'
        order.payment_method = 'paystack'
        order.save(update_fields=['status', 'payment_method'])

        # Fulfillment + seller notification
        for item in order.items.all():
            website = item.website

            if item.type == 'purchase':
                website.status = 'sold'
                website.is_available = False
            elif item.type == 'rental':
                website.status = 'rented'
            elif item.type == 'installment':
                website.status = 'installment'

            website.save()

            seller = website.owner
            if seller and seller != order.buyer:
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"💰 Payment received for Order #{order.id} "
                        f"({item.get_type_display()} of '{website.name}'). "
                        f"Amount: ₦{int(payment.amount):,}"
                    ),
                    link=f"/orders/{order.id}/",
                )

        # Audit log
        log_action(
            user=order.buyer,
            action='payment_success',
            obj=order,
            object_type='Order',
            description=f"Payment success for order #{order.id}",
            metadata={
                'reference': reference,
                'amount': float(payment.amount),
                'gateway': 'paystack',
            },
        )

    print(f"[WEBHOOK] Processed charge for Order #{order.id}")
    return HttpResponse('Webhook processed', status=200)


# ----------------------------------------------------------------------
# HANDLER: transfer.success / transfer.failed / transfer.reversed
# ----------------------------------------------------------------------

def _handle_transfer_event(event, data):
    reference = data.get('reference')
    if not reference:
        return HttpResponse('Missing reference', status=400)

    try:
        payout = Payout.objects.select_related('seller').get(reference=reference)
    except Payout.DoesNotExist:
        return HttpResponse('Payout not found', status=404)

    # Idempotency: already in a final state
    if payout.status in ('paid', 'failed'):
        return HttpResponse('Already processed', status=200)

    with transaction.atomic():
        transfer_status = event.split('.')[1]  # success | failed | reversed

        if transfer_status == 'success':
            payout.status = 'paid'
            payout.paid_at = timezone.now()
            payout.paystack_transfer_status = 'success'
            payout.save(update_fields=['status', 'paid_at', 'paystack_transfer_status'])

            Notification.objects.create(
                recipient=payout.seller,
                message=(
                    f"✅ Payout complete! ₦{int(payout.amount):,} "
                    f"has been sent to your bank."
                ),
                link="/dashboard/payouts",
            )

            log_action(
                user=payout.seller,
                action='payment_success',
                obj=payout,
                object_type='Payout',
                description=f"Payout completed for {payout.seller.username}",
                metadata={
                    'amount': float(payout.amount),
                    'reference': reference,
                    'transfer_code': payout.paystack_transfer_code,
                },
            )

        else:
            # failed or reversed
            payout.status = 'failed'
            payout.paystack_transfer_status = transfer_status
            payout.notes = data.get('reason') or data.get('message', 'Transfer failed.')
            payout.save(update_fields=['status', 'paystack_transfer_status', 'notes'])

            Notification.objects.create(
                recipient=payout.seller,
                message=(
                    f"❌ Payout failed. We're reviewing the issue. "
                    f"Reference: {reference}"
                ),
                link="/dashboard/payouts",
            )

            log_action(
                user=payout.seller,
                action='payment_failed',
                obj=payout,
                object_type='Payout',
                description=f"Payout {transfer_status} for {payout.seller.username}",
                metadata={
                    'amount': float(payout.amount),
                    'reference': reference,
                    'reason': payout.notes,
                },
            )

    print(f"[WEBHOOK] Transfer {transfer_status} for Payout #{payout.id}")
    return HttpResponse('Transfer event processed', status=200)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([PaymentRateThrottle])
def initialize_payment(request, order_id):
    """
    Initialize a Paystack transaction for the given order.
    Converts USD → NGN using the live exchange rate (Paystack only supports NGN).
    Returns an authorization_url the frontend redirects to.
    """
    try:
        order = Order.objects.get(id=order_id, buyer=request.user)
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    if order.status != 'pending':
        return Response(
            {'error': f'Order is already {order.status}.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # ─────────────────────────────────────────────
    # CURRENCY CONVERSION
    # ─────────────────────────────────────────────
    original_amount = float(order.total_amount)
    original_currency = (order.currency or 'USD').upper()

    if original_currency == 'USD':
        rate = get_live_usd_to_ngn_rate()
        ngn_amount = original_amount * rate
    elif original_currency == 'NGN':
        rate = None
        ngn_amount = original_amount
    else:
        return Response(
            {'error': f'Currency {original_currency} is not supported for payment.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Paystack expects the smallest subunit (kobo for NGN)
    amount_in_kobo = int(round(ngn_amount * 100))

    # Build a unique reference
    import uuid
    reference = f"WV-{order.id}-{uuid.uuid4().hex[:10]}"

    # Store the Payment record with the NGN amount actually charged
    payment = Payment.objects.create(
        order=order,
        amount=ngn_amount,          # NGN amount (what Paystack will charge)
        gateway='paystack',
        reference=reference,
        status='pending'
    )

    # Callback URL for user redirect after payment
    callback_url = request.data.get(
        'callback_url',
        'http://localhost:5173/payment/callback'
    )

    payload = {
        'email': request.user.email or f"user{request.user.id}@webvault.com",
        'amount': amount_in_kobo,
        'reference': reference,
        'callback_url': callback_url,
        'currency': 'NGN',
        'metadata': {
            'order_id': order.id,
            'user_id': request.user.id,
            'website_id': order.items.first().website.id if order.items.exists() else None,
            'original_amount': original_amount,
            'original_currency': original_currency,
            'usd_to_ngn_rate': rate,
            'ngn_amount': ngn_amount,
        },
    }

    headers = {
        'Authorization': f'Bearer {settings.PAYSTACK_PRIVATE_KEY}',
        'Content-Type': 'application/json',
    }

    try:
        response = requests.post(
            'https://api.paystack.co/transaction/initialize',
            json=payload,
            headers=headers,
            timeout=30
        )
        response_data = response.json()

        if not response_data.get('status'):
            return Response(
                {'error': response_data.get('message', 'Payment initialization failed.')},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response({
            'authorization_url': response_data['data']['authorization_url'],
            'access_code': response_data['data']['access_code'],
            'reference': reference,
            'original_amount': original_amount,
            'original_currency': original_currency,
            'ngn_amount': ngn_amount,
            'rate': rate,
        })

    except requests.RequestException as e:
        return Response(
            {'error': f'Could not reach Paystack: {str(e)}'},
            status=status.HTTP_502_BAD_GATEWAY
        )


# ----------------------------------------------------------------------
# VERIFY PAYMENT (called from frontend after callback)
# ----------------------------------------------------------------------

# ----------------------------------------------------------------------
# EXCHANGE RATE PREVIEW
# ----------------------------------------------------------------------

@api_view(['GET'])
def exchange_rate_view(request):
    """
    Returns the current USD → NGN rate so the frontend can preview charges.
    """
    rate = get_live_usd_to_ngn_rate()
    return Response({
        'usd_to_ngn': rate,
        'source': 'open.er-api.com',
        'cached': True,
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def verify_payment(request, reference):
    """
    Verify a payment with Paystack and update order status if successful.
    """
    try:
        payment = Payment.objects.get(
            reference=reference,
            order__buyer=request.user
        )
    except Payment.DoesNotExist:
        return Response(
            {'error': 'Payment not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # If already processed, return early
    if payment.status == 'success':
        return Response({
            'status': 'success',
            'order_id': payment.order.id,
            'message': 'Payment already verified.',
        })

    headers = {
        'Authorization': f'Bearer {settings.PAYSTACK_PRIVATE_KEY}',
    }

    try:
        response = requests.get(
            f'https://api.paystack.co/transaction/verify/{reference}',
            headers=headers,
            timeout=30
        )
        data = response.json()

        if not data.get('status') or data['data']['status'] != 'success':
            payment.status = 'failed'
            payment.save()
            return Response(
                {'error': 'Payment was not successful.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Mark payment as successful
        payment.status = 'success'
        payment.save()

        # Mark order as paid
        order = payment.order
        order.status = 'paid'
        order.payment_method = 'paystack'
        order.save()

        # Fulfillment – update website status
        for item in order.items.all():
            website = item.website

            if item.type == 'purchase':
                website.status = 'sold'
                website.is_available = False
            elif item.type == 'rental':
                website.status = 'rented'
            elif item.type == 'installment':
                website.status = 'installment'

            website.save()

            # Notify the seller
            seller = website.owner
            if seller and seller != order.buyer:
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"Payment received for Order #{order.id} "
                        f"({item.get_type_display()} of '{website.name}'). "
                        f"Amount: ₦{int(payment.amount):,}"
                    ),
                    link=f"/orders/{order.id}/"
                )

        return Response({
            'status': 'success',
            'order_id': order.id,
            'message': 'Payment verified and order updated.',
        })

    except requests.RequestException as e:
        return Response(
            {'error': f'Verification failed: {str(e)}'},
            status=status.HTTP_502_BAD_GATEWAY
        )
    
class OrderDeleteView(generics.DestroyAPIView):
    """
    Allows a buyer to delete their own order ONLY if it's still pending.
    Deleting cascades to OrderItem → Rental/InstallmentPlan → InstallmentPayment.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Only pending orders belonging to the current user
        return Order.objects.filter(
            buyer=self.request.user,
            status='pending'
        )

    def destroy(self, request, *args, **kwargs):
        try:
            order = self.get_object()
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found or cannot be deleted (only pending orders can be cancelled).'},
                status=status.HTTP_404_NOT_FOUND
            )

        order_id = order.id
        self.perform_destroy(order)

        return Response(
            {'message': f'Order #{order_id} has been cancelled successfully.'},
            status=status.HTTP_200_OK
        )




# ----------------------------------------------------------------------
# ADMIN — OVERVIEW STATS
# ----------------------------------------------------------------------

class AdminOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        commission_rate = float(settings.PLATFORM_COMMISSION_RATE)

        # Users
        total_users = User.objects.count()
        total_sellers = User.objects.filter(is_seller=True).count()
        total_buyers = User.objects.filter(is_buyer=True).count()
        total_staff = User.objects.filter(is_staff=True).count()
        active_users = User.objects.filter(is_active=True).count()

        # Listings
        total_listings = Website.objects.count()
        available_listings = Website.objects.filter(is_available=True, status='available').count()
        sold_listings = Website.objects.filter(status='sold').count()
        rented_listings = Website.objects.filter(status='rented').count()
        installment_listings = Website.objects.filter(status='installment').count()

        # Orders
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status='pending').count()
        paid_orders = Order.objects.filter(status='paid').count()
        completed_orders = Order.objects.filter(status='completed').count()
        cancelled_orders = Order.objects.filter(status='cancelled').count()

        # Revenue
        paid_qs = Order.objects.filter(status__in=['paid', 'completed'])
        gross_revenue = paid_qs.aggregate(t=Sum('total_amount'))['t'] or 0
        gross_revenue = float(gross_revenue)
        platform_commission = gross_revenue * commission_rate

        # Recent items
        recent_users = [
            {
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'is_seller': u.is_seller,
                'is_buyer': u.is_buyer,
                'date_joined': u.date_joined,
            }
            for u in User.objects.order_by('-date_joined')[:5]
        ]

        recent_orders = [
            {
                'id': o.id,
                'buyer_username': o.buyer.username if o.buyer else None,
                'total_amount': float(o.total_amount),
                'currency': o.currency,
                'status': o.status,
                'created_at': o.created_at,
            }
            for o in Order.objects.select_related('buyer').order_by('-created_at')[:5]
        ]

        return Response({
            'users': {
                'total': total_users,
                'sellers': total_sellers,
                'buyers': total_buyers,
                'staff': total_staff,
                'active': active_users,
            },
            'listings': {
                'total': total_listings,
                'available': available_listings,
                'sold': sold_listings,
                'rented': rented_listings,
                'installment': installment_listings,
            },
            'orders': {
                'total': total_orders,
                'pending': pending_orders,
                'paid': paid_orders,
                'completed': completed_orders,
                'cancelled': cancelled_orders,
            },
            'revenue': {
                'gross': gross_revenue,
                'commission': platform_commission,
                'commission_rate': commission_rate,
            },
            'recent_users': recent_users,
            'recent_orders': recent_orders,
        })


# ----------------------------------------------------------------------
# ADMIN — ORDERS LIST
# ----------------------------------------------------------------------

class AdminOrderListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = Order.objects.select_related('buyer').order_by('-created_at')

        # Status filter
        status = request.query_params.get('status', '').strip()
        if status:
            qs = qs.filter(status=status)

        # Search by buyer username or order id
        search = request.query_params.get('search', '').strip()
        if search:
            if search.isdigit():
                qs = qs.filter(Q(id=int(search)) | Q(buyer__username__icontains=search))
            else:
                qs = qs.filter(buyer__username__icontains=search)

        data = []
        for o in qs[:200]:
            data.append({
                'id': o.id,
                'buyer_id': o.buyer.id if o.buyer else None,
                'buyer_username': o.buyer.username if o.buyer else None,
                'status': o.status,
                'total_amount': float(o.total_amount),
                'currency': o.currency,
                'payment_method': o.payment_method,
                'created_at': o.created_at,
                'updated_at': o.updated_at,
            })
        return Response(data)


# ----------------------------------------------------------------------
# PAYSTACK BANKS LIST
# ----------------------------------------------------------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_banks(request):
    """Return list of Nigerian banks from Paystack."""
    banks = fetch_nigerian_banks()
    return Response(banks)


# ----------------------------------------------------------------------
# RESOLVE ACCOUNT NAME (preview before saving)
# ----------------------------------------------------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def resolve_bank_account(request):
    """Resolve account number → account name (Paystack)."""
    account_number = request.data.get('account_number', '').strip()
    bank_code = request.data.get('bank_code', '').strip()

    if not account_number or not bank_code:
        return Response(
            {'error': 'account_number and bank_code are required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    account_name = resolve_account_number(account_number, bank_code)

    if not account_name:
        return Response(
            {'error': 'Could not resolve account. Please check the details.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response({'account_name': account_name})


# ----------------------------------------------------------------------
# SAVE / UPDATE BANK ACCOUNT
# ----------------------------------------------------------------------

class SellerBankAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Retrieve the seller's bank account."""
        try:
            account = BankAccount.objects.get(seller=request.user)
        except BankAccount.DoesNotExist:
            return Response({'bank_account': None})

        return Response({
            'bank_account': BankAccountSerializer(account).data
        })

    def post(self, request):
        """Create or update the seller's bank account."""
        account_number = request.data.get('account_number', '').strip()
        bank_code = request.data.get('bank_code', '').strip()
        bank_name = request.data.get('bank_name', '').strip()

        if not account_number or not bank_code:
            return Response(
                {'error': 'account_number and bank_code are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Resolve account name with Paystack
        account_name = resolve_account_number(account_number, bank_code)
        if not account_name:
            return Response(
                {'error': 'Could not resolve account. Please check the details.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create Paystack transfer recipient
        recipient_code = create_transfer_recipient(
            name=account_name,
            account_number=account_number,
            bank_code=bank_code,
        )

        if not recipient_code:
            return Response(
                {'error': 'Could not create Paystack recipient. Try again.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Save or update
        account, created = BankAccount.objects.update_or_create(
            seller=request.user,
            defaults={
                'bank_code': bank_code,
                'bank_name': bank_name or bank_code,
                'account_number': account_number,
                'account_name': account_name,
                'recipient_code': recipient_code,
                'is_verified': True,
            },
        )

        log_action(
            request=request,
            action='update' if not created else 'create',
            obj=account,
            object_type='BankAccount',
            description=f"{'Updated' if not created else 'Added'} bank account ({account.bank_name} • {account.account_number})",
            metadata={
                'bank_name': account.bank_name,
                'account_number': account.account_number,
                'account_name': account.account_name,
            },
        )

        return Response({
            'message': 'Bank account saved successfully.',
            'bank_account': BankAccountSerializer(account).data,
        })


# ----------------------------------------------------------------------
# SELLER PAYOUTS — CREATE REQUEST
# ----------------------------------------------------------------------

class SellerPayoutRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        # 1. Must have a bank account
        try:
            bank = BankAccount.objects.get(seller=user, is_verified=True)
        except BankAccount.DoesNotExist:
            return Response(
                {'error': 'Please add a verified bank account first.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 2. Parse amount
        try:
            amount = Decimal(str(request.data.get('amount', 0)))
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid amount.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if amount <= 0:
            return Response(
                {'error': 'Amount must be greater than zero.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 3. Check for existing pending/processing payout
        existing = Payout.objects.filter(
            seller=user,
            status__in=['pending', 'approved', 'processing']
        ).exists()
        if existing:
            return Response(
                {'error': 'You already have a payout in progress.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 4. Compute available balance (reuse earnings logic)
        commission_rate = Decimal(str(settings.PLATFORM_COMMISSION_RATE))
        paid_items = OrderItem.objects.filter(
            website__owner=user,
            order__status__in=['paid', 'completed']
        )
        total_gross = sum(Decimal(str(i.price)) for i in paid_items)
        total_net = total_gross * (1 - commission_rate)

        paid_payouts = Payout.objects.filter(
            seller=user, status='paid'
        ).aggregate(t=Sum('amount'))['t'] or Decimal('0.00')

        available = total_net - paid_payouts

        if amount > available:
            return Response(
                {'error': f'Amount exceeds available balance (${available:.2f}).'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 5. Create payout record
        reference = f"PAY-{user.id}-{uuid.uuid4().hex[:10]}"

        payout = Payout.objects.create(
            seller=user,
            amount=amount,
            status='pending',
            reference=reference,
            bank_account_snapshot={
                'bank_name': bank.bank_name,
                'bank_code': bank.bank_code,
                'account_number': bank.account_number,
                'account_name': bank.account_name,
                'recipient_code': bank.recipient_code,
            },
        )

        # 6. Notify admin(s)
        for admin_user in User.objects.filter(is_staff=True, is_active=True):
            Notification.objects.create(
                recipient=admin_user,
                message=f"Payout request from {user.username} for ${amount}",
                link=f"/admin/payouts",
            )

        log_action(
            request=request,
            action='create',
            obj=payout,
            object_type='Payout',
            description=f"Payout requested: ${amount}",
            metadata={'amount': float(amount), 'reference': reference},
        )

        return Response({
            'message': 'Payout request submitted for review.',
            'payout': PayoutSerializer(payout).data,
        })


# ----------------------------------------------------------------------
# SELLER — LIST PAYOUTS
# ----------------------------------------------------------------------

class SellerPayoutListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = PayoutSerializer

    def get_queryset(self):
        return Payout.objects.filter(seller=self.request.user).order_by('-created_at')


# ----------------------------------------------------------------------
# ADMIN — LIST PAYOUTS
# ----------------------------------------------------------------------

class AdminPayoutListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = PayoutSerializer

    def get_queryset(self):
        qs = Payout.objects.select_related('seller', 'approved_by').order_by('-created_at')

        status_filter = self.request.query_params.get('status', '').strip()
        if status_filter:
            qs = qs.filter(status=status_filter)

        return qs


# ----------------------------------------------------------------------
# ADMIN — APPROVE PAYOUT (triggers Paystack Transfer)
# ----------------------------------------------------------------------

class AdminPayoutApproveView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            payout = Payout.objects.get(pk=pk)
        except Payout.DoesNotExist:
            return Response({'error': 'Payout not found.'}, status=404)

        if payout.status != 'pending':
            return Response(
                {'error': f'Payout is already {payout.status}.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        snapshot = payout.bank_account_snapshot
        recipient_code = snapshot.get('recipient_code')

        if not recipient_code:
            return Response(
                {'error': 'Bank account recipient missing.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Mark approved
        payout.status = 'approved'
        payout.approved_by = request.user
        payout.approved_at = timezone.now()
        payout.save()

        # Initiate Paystack transfer
        result = initiate_transfer(
            amount_naira=float(payout.amount),
            recipient_code=recipient_code,
            reason=f"WebVault payout #{payout.id}",
            reference=payout.reference,
        )

        if not result.get('success'):
            payout.status = 'failed'
            payout.notes = result.get('error', 'Paystack transfer failed.')
            payout.save()
            return Response(
                {'error': f"Transfer failed: {result.get('error')}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update with Paystack transfer details
        payout.status = 'processing'
        payout.paystack_transfer_code = result.get('transfer_code', '')
        payout.paystack_transfer_status = result.get('status', '')
        payout.save()

        # Notify seller
        Notification.objects.create(
            recipient=payout.seller,
            message=f"Your payout of ${payout.amount} is being processed.",
            link=f"/dashboard/payouts",
        )

        log_action(
            request=request,
            action='payment_success',
            obj=payout,
            object_type='Payout',
            description=f"Payout approved: ${payout.amount} for {payout.seller.username}",
            metadata={
                'amount': float(payout.amount),
                'reference': payout.reference,
                'transfer_code': result.get('transfer_code'),
            },
        )

        return Response({
            'message': 'Payout approved and transfer initiated.',
            'payout': PayoutSerializer(payout).data,
        })


# ----------------------------------------------------------------------
# ADMIN — REJECT PAYOUT
# ----------------------------------------------------------------------

class AdminPayoutRejectView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            payout = Payout.objects.get(pk=pk)
        except Payout.DoesNotExist:
            return Response({'error': 'Payout not found.'}, status=404)

        if payout.status != 'pending':
            return Response(
                {'error': f'Payout is already {payout.status}.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        reason = request.data.get('reason', '').strip()

        payout.status = 'rejected'
        payout.approved_by = request.user
        payout.rejection_reason = reason
        payout.save()

        Notification.objects.create(
            recipient=payout.seller,
            message=f"Your payout request was rejected. Reason: {reason or 'Contact support.'}",
            link=f"/dashboard/payouts",
        )

        log_action(
            request=request,
            action='update',
            obj=payout,
            object_type='Payout',
            description=f"Payout rejected: ${payout.amount} for {payout.seller.username}",
            metadata={
                'amount': float(payout.amount),
                'reason': reason,
            },
        )

        return Response({
            'message': 'Payout rejected.',
            'payout': PayoutSerializer(payout).data,
        })
# ----------------------------------------------------------------------
# HANDOVER — CREATE ON PAYMENT
# ----------------------------------------------------------------------

def ensure_handover(order_item):
    """
    Idempotent: creates a Handover for an OrderItem if missing.
    Called from payment confirmation flows.
    """
    handover, created = Handover.objects.get_or_create(
        order_item=order_item,
        defaults={'status': 'pending'},
    )
    return handover


# ----------------------------------------------------------------------
# HANDOVER — READ (context-aware)
# ----------------------------------------------------------------------

class HandoverDetailView(APIView):
    """
    Buyer or seller can fetch the handover for their order_item.
    Returns a role-appropriate serialized view.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_item_id):
        try:
            item = OrderItem.objects.select_related(
                'website', 'website__owner', 'order', 'order__buyer'
            ).get(id=order_item_id)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Order item not found.'}, status=404)

        user = request.user
        is_buyer = item.order.buyer_id == user.id
        is_seller = item.website.owner_id == user.id

        if not (is_buyer or is_seller):
            return Response({'error': 'Not authorized.'}, status=403)

        # Order must be paid for handover to exist
        if item.order.status not in ('paid', 'completed'):
            return Response(
                {'error': 'Handover is only available after payment is confirmed.'},
                status=400,
            )

        handover = ensure_handover(item)

        serializer_class = (
            HandoverBuyerViewSerializer if is_buyer
            else HandoverSellerSerializer
        )
        return Response({
            'role': 'buyer' if is_buyer else 'seller',
            'handover': serializer_class(handover).data,
        })


# ----------------------------------------------------------------------
# HANDOVER — SELLER PREPARES
# ----------------------------------------------------------------------

class HandoverPrepareView(APIView):
    """
    Seller submits delivery files, notes, credentials, and checklist.
    Once submitted, buyer is notified.
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, order_item_id):
        try:
            item = OrderItem.objects.select_related(
                'website', 'website__owner', 'order', 'order__buyer'
            ).get(id=order_item_id)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Order item not found.'}, status=404)

        if item.website.owner_id != request.user.id:
            return Response({'error': 'Only the seller can prepare handover.'}, status=403)

        if item.order.status not in ('paid', 'completed'):
            return Response(
                {'error': 'Payment must be confirmed before handover.'},
                status=400,
            )

        handover = ensure_handover(item)

        if handover.status == 'completed':
            return Response(
                {'error': 'Handover is already completed.'},
                status=400,
            )

        # ─── Parse payload ───
        delivery_files = request.data.get('delivery_files', [])
        delivery_notes = request.data.get('delivery_notes', '').strip()
        checklist = request.data.get('checklist', {})
        credentials = request.data.get('credentials', {})

        # ─── Validate ───
        if not isinstance(delivery_files, list):
            return Response({'error': 'delivery_files must be a list.'}, status=400)

        if not isinstance(checklist, dict):
            return Response({'error': 'checklist must be an object.'}, status=400)

        if not delivery_notes and not delivery_files and not credentials:
            return Response(
                {'error': 'Provide at least files, notes, or credentials.'},
                status=400,
            )

        # ─── Encrypt credentials ───
        try:
            encrypted = encrypt_credentials(credentials) if credentials else ''
        except EncryptionError as e:
            return Response({'error': str(e)}, status=400)

        # ─── Persist ───
        handover.delivery_files = delivery_files
        handover.delivery_notes = delivery_notes
        handover.checklist = checklist
        handover.credentials_encrypted = encrypted
        handover.seller_prepared_at = timezone.now()
        handover.status = 'prepared'
        handover.save()

        # ─── Notify buyer ───
        Notification.objects.create(
            recipient=item.order.buyer,
            message=(
                f"🎁 Your handover for '{item.website.name}' is ready. "
                f"Review the delivery and confirm receipt."
            ),
            link=f"/orders/{item.order.id}/handover",
        )

        # ─── Audit log ───
        log_action(
            request=request,
            action='update',
            obj=handover,
            object_type='Handover',
            description=f"Seller prepared handover for '{item.website.name}'",
            metadata={
                'order_id': item.order.id,
                'files_count': len(delivery_files),
                'has_credentials': bool(credentials),
            },
        )

        return Response({
            'message': 'Handover submitted. Buyer has been notified.',
            'handover': HandoverSellerSerializer(handover).data,
        })


# ----------------------------------------------------------------------
# HANDOVER — BUYER REVEALS CREDENTIALS
# ----------------------------------------------------------------------

class HandoverRevealView(APIView):
    """
    Buyer reveals encrypted credentials for a limited time.
    Every reveal is audit-logged.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_item_id):
        try:
            item = OrderItem.objects.select_related(
                'website', 'order', 'order__buyer'
            ).get(id=order_item_id)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Order item not found.'}, status=404)

        if item.order.buyer_id != request.user.id:
            return Response(
                {'error': 'Only the buyer can reveal credentials.'},
                status=403,
            )

        try:
            handover = Handover.objects.get(order_item=item)
        except Handover.DoesNotExist:
            return Response({'error': 'Handover not found.'}, status=404)

        if handover.status not in ('prepared', 'completed', 'disputed'):
            return Response(
                {'error': 'Credentials are not available yet.'},
                status=400,
            )

        if not handover.credentials_encrypted:
            return Response({'credentials': []})

        try:
            creds = decrypt_credentials(handover.credentials_encrypted)
        except EncryptionError as e:
            return Response({'error': str(e)}, status=500)

        # ─── Update reveal tracking ───
        handover.reveal_count = models.F('reveal_count') + 1
        handover.last_revealed_at = timezone.now()
        handover.save(update_fields=['reveal_count', 'last_revealed_at'])
        handover.refresh_from_db()

        # ─── Audit log (critical for disputes) ───
        log_action(
            request=request,
            action='other',
            obj=handover,
            object_type='Handover',
            description=f"Buyer revealed credentials for '{item.website.name}'",
            metadata={
                'order_id': item.order.id,
                'reveal_count': handover.reveal_count,
            },
        )

        # ─── Return decrypted values ───
        return Response({
            'credentials': [
                {'key': k, 'label': v.get('label', k), 'value': v.get('value', '')}
                for k, v in creds.items()
            ],
            'reveal_count': handover.reveal_count,
        })


# ----------------------------------------------------------------------
# HANDOVER — BUYER CONFIRMS RECEIPT
# ----------------------------------------------------------------------

class HandoverConfirmView(APIView):
    """
    Buyer confirms the handover is complete.
    This finalizes the order and starts the escrow timer.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_item_id):
        try:
            item = OrderItem.objects.select_related(
                'website', 'order', 'order__buyer'
            ).get(id=order_item_id)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Order item not found.'}, status=404)

        if item.order.buyer_id != request.user.id:
            return Response({'error': 'Only the buyer can confirm.'}, status=403)

        try:
            handover = Handover.objects.get(order_item=item)
        except Handover.DoesNotExist:
            return Response({'error': 'Handover not found.'}, status=404)

        if handover.status != 'prepared':
            return Response(
                {'error': f'Cannot confirm handover in status: {handover.status}.'},
                status=400,
            )

        now = timezone.now()

        # ─── Finalize handover ───
        handover.status = 'completed'
        handover.buyer_confirmed_at = now
        handover.save(update_fields=['status', 'buyer_confirmed_at'])

        # ─── Finalize order ───
        order = item.order
        # Only mark the order completed if ALL items are handover-completed
        all_done = all(
            hasattr(i, 'handover') and i.handover.status == 'completed'
            for i in order.items.all()
        )
        if all_done:
            order.status = 'completed'
            order.completed_at = now
            order.save(update_fields=['status', 'completed_at'])

        # ─── Notify seller ───
        seller = item.website.owner
        Notification.objects.create(
            recipient=seller,
            message=(
                f"✅ {item.order.buyer.username} confirmed receipt of "
                f"'{item.website.name}'. Payout will be available in 7 days."
            ),
            link=f"/orders/{item.order.id}/handover",
        )

        # ─── Audit log ───
        log_action(
            request=request,
            action='payment_success',
            obj=handover,
            object_type='Handover',
            description=f"Buyer confirmed handover for '{item.website.name}'",
            metadata={
                'order_id': order.id,
                'completed_at': now.isoformat(),
            },
        )

        return Response({
            'message': 'Handover confirmed. Thank you!',
            'handover': HandoverBuyerViewSerializer(handover).data,
        })


# ----------------------------------------------------------------------
# HANDOVER — BUYER RAISES DISPUTE
# ----------------------------------------------------------------------

class HandoverDisputeView(APIView):
    """
    Buyer disputes the handover (files missing, wrong credentials, etc.)
    Admin reviews.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_item_id):
        try:
            item = OrderItem.objects.select_related(
                'website', 'order', 'order__buyer'
            ).get(id=order_item_id)
        except OrderItem.DoesNotExist:
            return Response({'error': 'Order item not found.'}, status=404)

        if item.order.buyer_id != request.user.id:
            return Response({'error': 'Only the buyer can dispute.'}, status=403)

        try:
            handover = Handover.objects.get(order_item=item)
        except Handover.DoesNotExist:
            return Response({'error': 'Handover not found.'}, status=404)

        if handover.status not in ('prepared',):
            return Response(
                {'error': 'You can only dispute a prepared handover.'},
                status=400,
            )

        reason = request.data.get('reason', '').strip()
        if not reason:
            return Response({'error': 'Dispute reason is required.'}, status=400)

        handover.status = 'disputed'
        handover.dispute_reason = reason[:2000]
        handover.dispute_raised_at = timezone.now()
        handover.save()

        # ─── Notify seller ───
        Notification.objects.create(
            recipient=item.website.owner,
            message=(
                f"⚠️ {item.order.buyer.username} disputed the handover of "
                f"'{item.website.name}'. Please review their concern."
            ),
            link=f"/orders/{item.order.id}/handover",
        )

        # ─── Notify admins ───
        User = get_user_model()
        for admin_user in User.objects.filter(is_staff=True, is_active=True):
            Notification.objects.create(
                recipient=admin_user,
                message=(
                    f"🚨 Dispute raised on Order #{item.order.id} — "
                    f"'{item.website.name}'"
                ),
                link=f"/admin/disputes",
            )

        # ─── Audit log ───
        log_action(
            request=request,
            action='other',
            obj=handover,
            object_type='Handover',
            description=f"Buyer disputed handover for '{item.website.name}'",
            metadata={
                'order_id': item.order.id,
                'reason': reason[:500],
            },
        )

        return Response({
            'message': 'Dispute submitted. An admin will review it.',
            'handover': HandoverBuyerViewSerializer(handover).data,
        })
