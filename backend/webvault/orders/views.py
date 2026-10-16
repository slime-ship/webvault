"""
Orders app views.

Sections:
    1. Import & setup
    2. Order creation & retrieval
    3. Buyer dashboard endpoints
    4. Seller earnings & payouts
    5. Notifications
    6. Payments (init / verify / webhook)
    7. Paystack banks & account resolution
    8. Seller payout request flow
    9. Admin payouts
   10. Handover system
"""

# ─────────────────────────────────────────────
# 1. IMPORTS & SETUP
# ─────────────────────────────────────────────
import json
import hmac
import hashlib
import uuid
import requests

from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import models, transaction
from django.db.models import Sum, Count, F, Q, Avg
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from audit.utils import log_action
from accounts.throttles import PaymentRateThrottle, OrderRateThrottle
from marketplace.models import Website
from marketplace.serializers import WebsiteSerializer

from .models import (
    Order, OrderItem, Payment, Payout, Rental,
    InstallmentPlan, InstallmentPayment,
    Notification, BankAccount, Handover,
    InstallmentDefault,        # ← ADD THIS
)
from .serializers import *
from .utils import *
from .encryption import *

User = get_user_model()


# ═════════════════════════════════════════════
# 2. ORDER CREATION & RETRIEVAL
# ═════════════════════════════════════════════

class OrderCreateView(generics.CreateAPIView):
    """
    Creates a new order (purchase, rental, or installment).

    - Validates payload via OrderCreateSerializer
    - Enforces installment consent
    - Notifies affected sellers
    - Writes an audit log entry
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderCreateSerializer
    throttle_classes = [OrderRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()

        first_item = order.items.first()

        # ─────────────────────────────────────────────
        # 1. NOTIFY SELLERS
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
        # 2. AUDIT LOG
        # ─────────────────────────────────────────────
        order_type_label = (
            first_item.get_type_display() if first_item else 'unknown'
        )

        log_action(
            request=request,
            action='create',
            obj=order,
            object_type='Order',
            description=(
                f"Order #{order.id} created ({order_type_label})"
            ),
            metadata={
                'order_id': order.id,
                'total_amount': float(order.total_amount),
                'currency': order.currency,
                'installment_consent': (
                    request.data.get('installment_consent', False)
                    if first_item and first_item.type == 'installment'
                    else None
                ),
                'items': [
                    {
                        'website_id': item.website.id,
                        'website_name': item.website.name,
                        'seller_id': (
                            item.website.owner.id
                            if item.website.owner else None
                        ),
                        'seller_username': (
                            item.website.owner.username
                            if item.website.owner else None
                        ),
                        'type': item.type,
                        'price': float(item.price),
                    }
                    for item in order.items.all()
                ],
            },
        )

        # ─────────────────────────────────────────────
        # 3. RESPONSE
        # ─────────────────────────────────────────────
        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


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


class OrderDeleteView(generics.DestroyAPIView):
    """
    Allows a buyer to delete their own order ONLY if it's still pending.
    Deleting cascades to OrderItem → Rental/InstallmentPlan → InstallmentPayment.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            buyer=self.request.user,
            status='pending',
        )

    def destroy(self, request, *args, **kwargs):
        try:
            order = self.get_object()
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found or cannot be deleted '
                          '(only pending orders can be cancelled).'},
                status=status.HTTP_404_NOT_FOUND,
            )

        order_id = order.id
        self.perform_destroy(order)

        return Response(
            {'message': f'Order #{order_id} has been cancelled successfully.'},
            status=status.HTTP_200_OK,
        )


# ═════════════════════════════════════════════
# 3. BUYER DASHBOARD ENDPOINTS
# ═════════════════════════════════════════════

class BuyerDashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        purchases = Order.objects.filter(
            buyer=user,
            status__in=['paid', 'completed'],
            items__type='purchase',
        ).distinct()

        active_rentals = Rental.objects.filter(
            order_item__order__buyer=user,
            status='active',
            end_date__gte=timezone.now().date(),
        )

        active_installments = InstallmentPlan.objects.filter(
            order_item__order__buyer=user,
            status='active',
        )

        total_spent = purchases.aggregate(total=Sum('total_amount'))['total'] or 0

        return Response({
            'total_purchases': purchases.count(),
            'total_spent': total_spent,
            'active_rentals': active_rentals.count(),
            'active_installments': active_installments.count(),
            'total_orders': Order.objects.filter(buyer=user).count(),
        })

class BuyerPurchasesView(generics.ListAPIView):
    """
    Websites the buyer has purchased outright.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WebsiteSerializer

    def get_queryset(self):
        return Website.objects.filter(
            orderitem__order__buyer=self.request.user,
            orderitem__order__status__in=['paid', 'completed'],
            orderitem__type='purchase',
        ).distinct()


# ═════════════════════════════════════════════
# BUYER — RENTALS
# ═════════════════════════════════════════════
class BuyerRentalsView(generics.ListAPIView):
    """
    Returns the buyer's active rentals (still within their end_date).
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        rentals = Rental.objects.filter(
            order_item__order__buyer=request.user,
            status='active',
            end_date__gte=timezone.now().date(),
        ).select_related('order_item__website', 'order_item__order')

        data = []
        for rental in rentals:
            website = rental.order_item.website
            order = rental.order_item.order

            data.append({
                'id': rental.id,
                'website_name': website.name,
                'website_id': website.id,
                'start_date': rental.start_date,
                'end_date': rental.end_date,
                'duration_days': rental.duration_days,
                'status': rental.status,
                'price': rental.order_item.price,
                'currency': order.currency,
            })

        return Response(data)


# ═════════════════════════════════════════════
# BUYER — INSTALLMENTS
# ═════════════════════════════════════════════

class BuyerInstallmentsView(generics.ListAPIView):
    """
    Returns the buyer's active installment plans with:
    - Progress summary
    - Full payment schedule
    - Suspension state (from the kill switch)
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        plans = InstallmentPlan.objects.filter(
            order_item__order__buyer=request.user,
            status='active',
        ).select_related(
            'order_item__website',
            'order_item__order',
        )

        data = []
        for plan in plans:
            website = plan.order_item.website
            order = plan.order_item.order

            # ─── Total paid so far ───
            total_paid = plan.payments.filter(status='paid').aggregate(
                total=Sum('amount')
            )['total'] or 0

            # ─── Progress percentage ───
            progress = (
                int((total_paid / plan.total_amount) * 100)
                if plan.total_amount > 0 else 0
            )

            # ─── Payment schedule ───
            payments = list(
                plan.payments.order_by('due_date').values(
                    'id',
                    'amount',
                    'due_date',
                    'paid_date',
                    'status',
                )
            )

            data.append({
                'id': plan.id,
                'order_id': order.id,
                'order_status': order.status,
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

                # ─── Payment schedule ───
                'payments': payments,

                # ─── Suspension state (kill switch) ───
                'suspended_at': plan.suspended_at,
                'suspension_reason': plan.suspension_reason,
            })

        return Response(data)


class BuyerOrdersView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(
            buyer=self.request.user
        ).order_by('-created_at')


# ═════════════════════════════════════════════
# 4. SELLER EARNINGS & PAYOUTS
# ═════════════════════════════════════════════

class SellerEarningsView(APIView):
    """
    Returns the seller's earnings breakdown.

    Escrow: earnings become available for payout 7 days AFTER
    the buyer confirms handover receipt.
    """
    permission_classes = [permissions.IsAuthenticated]

    ESCROW_DAYS = 7

    def get(self, request):
        user = request.user
        commission_rate = Decimal(str(settings.PLATFORM_COMMISSION_RATE))
        now = timezone.now()
        escrow_cutoff = now - timedelta(days=self.ESCROW_DAYS)

        # All paid orders where this user is the seller
        paid_items = OrderItem.objects.filter(
            website__owner=user,
            order__status__in=['paid', 'completed'],
        ).select_related('order', 'website', 'handover')

        # ─────────────────────────────────────────────
        # GROSS / COMMISSION / NET (overall)
        # ─────────────────────────────────────────────
        total_gross = sum(Decimal(str(i.price)) for i in paid_items)
        total_commission = (total_gross * commission_rate).quantize(Decimal('0.01'))
        total_net = total_gross - total_commission

        # ─────────────────────────────────────────────
        # AVAILABLE vs PENDING ESCROW
        # ─────────────────────────────────────────────
        available_gross = Decimal('0.00')
        pending_escrow_gross = Decimal('0.00')
        awaiting_handover_gross = Decimal('0.00')

        escrow_items = []          # items currently in 7-day window
        available_items = []       # items ready to withdraw
        awaiting_handover = []     # handover not yet confirmed

        for item in paid_items:
            item_gross = Decimal(str(item.price))
            item_commission = (item_gross * commission_rate).quantize(Decimal('0.01'))
            item_net = item_gross - item_commission

            # Get handover (may not exist)
            handover = getattr(item, 'handover', None)

            if not handover or handover.status != 'completed':
                # Handover pending or disputed — not yet eligible for escrow clock
                awaiting_handover_gross += item_gross
                awaiting_handover.append({
                    'order_item_id': item.id,
                    'order_id': item.order.id,
                    'website_id': item.website.id,
                    'website_name': item.website.name,
                    'gross': float(item_gross),
                    'net': float(item_net),
                    'currency': item.order.currency,
                    'handover_status': handover.status if handover else 'not_started',
                })
                continue

            # Handover is completed
            confirmed_at = handover.buyer_confirmed_at
            release_at = confirmed_at + timedelta(days=self.ESCROW_DAYS)

            if confirmed_at <= escrow_cutoff:
                # Escrow window passed — available
                available_gross += item_gross
                available_items.append({
                    'order_item_id': item.id,
                    'order_id': item.order.id,
                    'website_id': item.website.id,
                    'website_name': item.website.name,
                    'gross': float(item_gross),
                    'net': float(item_net),
                    'currency': item.order.currency,
                    'confirmed_at': confirmed_at,
                    'released_at': release_at,
                })
            else:
                # Still in escrow window
                days_remaining = max(0, (release_at - now).days)
                pending_escrow_gross += item_gross
                escrow_items.append({
                    'order_item_id': item.id,
                    'order_id': item.order.id,
                    'website_id': item.website.id,
                    'website_name': item.website.name,
                    'gross': float(item_gross),
                    'net': float(item_net),
                    'currency': item.order.currency,
                    'confirmed_at': confirmed_at,
                    'release_date': release_at,
                    'days_remaining': days_remaining,
                })

        # Apply commission to totals
        available_net = available_gross * (1 - commission_rate)
        pending_escrow_net = pending_escrow_gross * (1 - commission_rate)
        awaiting_handover_net = awaiting_handover_gross * (1 - commission_rate)

        # ─────────────────────────────────────────────
        # PAYOUTS
        # ─────────────────────────────────────────────
        paid_payouts = Payout.objects.filter(
            seller=user, status='paid'
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        pending_payouts = Payout.objects.filter(
            seller=user, status__in=['pending', 'approved', 'processing']
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        # Withdrawable = (available - already paid out) - already-requested payouts
        available_balance = available_net - paid_payouts - pending_payouts
        if available_balance < 0:
            available_balance = Decimal('0.00')

        # ─────────────────────────────────────────────
        # BY-LISTING BREAKDOWN (unchanged)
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

        # ─────────────────────────────────────────────
        # RESPONSE
        # ─────────────────────────────────────────────
        return Response({
            # Totals
            'total_gross': float(total_gross),
            'total_commission': float(total_commission),
            'total_net': float(total_net),

            # Payout state
            'available_balance': float(available_balance),
            'pending_escrow': float(pending_escrow_net),
            'awaiting_handover': float(awaiting_handover_net),
            'paid_payouts': float(paid_payouts),
            'pending_payouts': float(pending_payouts),

            # Escrow config
            'escrow_days': self.ESCROW_DAYS,

            # Counts
            'total_sales': paid_items.count(),
            'commission_rate': float(commission_rate),

            # Breakdowns
            'escrow_items': escrow_items,              # NEW
            'available_items': available_items,        # NEW
            'awaiting_handover_items': awaiting_handover,  # NEW
            'by_listing': by_listing_list,
            'recent_transactions': recent_transactions,
        })
    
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


# ═════════════════════════════════════════════
# 5. NOTIFICATIONS
# ═════════════════════════════════════════════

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


# ═════════════════════════════════════════════
# 6. PAYMENTS — INIT / VERIFY / WEBHOOK
# ═════════════════════════════════════════════

@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([PaymentRateThrottle])
def initialize_payment(request, order_id):
    """
    Initialize a Paystack transaction for the given order.
    Converts USD → NGN using the live exchange rate.
    Returns an authorization_url the frontend redirects to.
    """
    try:
        order = Order.objects.get(id=order_id, buyer=request.user)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

    if order.status != 'pending':
        return Response(
            {'error': f'Order is already {order.status}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # ─── Currency conversion ───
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
            status=status.HTTP_400_BAD_REQUEST,
        )

    amount_in_kobo = int(round(ngn_amount * 100))
    reference = f"WV-{order.id}-{uuid.uuid4().hex[:10]}"

    Payment.objects.create(
        order=order,
        amount=ngn_amount,
        gateway='paystack',
        reference=reference,
        status='pending',
    )

    callback_url = request.data.get(
        'callback_url',
        'http://localhost:5173/payment/callback',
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
            timeout=30,
        )
        response_data = response.json()

        if not response_data.get('status'):
            return Response(
                {'error': response_data.get('message', 'Payment initialization failed.')},
                status=status.HTTP_400_BAD_REQUEST,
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
            status=status.HTTP_502_BAD_GATEWAY,
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def verify_payment(request, reference):
    """
    Verify a payment with Paystack and update order status if successful.
    Also creates handover records for each paid item.
    """
    try:
        payment = Payment.objects.get(
            reference=reference,
            order__buyer=request.user,
        )
    except Payment.DoesNotExist:
        return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

    if payment.status == 'success':
        return Response({
            'status': 'success',
            'order_id': payment.order.id,
            'message': 'Payment already verified.',
        })

    headers = {'Authorization': f'Bearer {settings.PAYSTACK_PRIVATE_KEY}'}

    try:
        response = requests.get(
            f'https://api.paystack.co/transaction/verify/{reference}',
            headers=headers,
            timeout=30,
        )
        data = response.json()

        if not data.get('status') or data['data']['status'] != 'success':
            payment.status = 'failed'
            payment.save()
            return Response(
                {'error': 'Payment was not successful.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payment.status = 'success'
        payment.save()

        order = payment.order
        order.status = 'paid'
        order.payment_method = 'paystack'
        order.save()

        # Fulfillment + notify sellers + create handover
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

            # ✅ CREATE HANDOVER (idempotent)
            ensure_handover(item)

            # Notify seller
            seller = website.owner
            if seller and seller != order.buyer:
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"💰 Payment received for Order #{order.id} "
                        f"({item.get_type_display()} of '{website.name}'). "
                        f"Amount: ₦{int(payment.amount):,}. "
                        f"Prepare the handover."
                    ),
                    link=f"/orders/{order.id}/handover",
                )

        return Response({
            'status': 'success',
            'order_id': order.id,
            'message': 'Payment verified and order updated.',
        })

    except requests.RequestException as e:
        return Response(
            {'error': f'Verification failed: {str(e)}'},
            status=status.HTTP_502_BAD_GATEWAY,
        )


@api_view(['GET'])
def exchange_rate_view(request):
    """Returns the current USD → NGN rate so the frontend can preview charges."""
    rate = get_live_usd_to_ngn_rate()
    return Response({
        'usd_to_ngn': rate,
        'source': 'exchangerate-api.com',
        'cached': True,
    })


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
    # ─── 1. Verify signature ───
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

    # ─── 2. Parse payload ───
    try:
        payload = json.loads(request.body)
    except json.JSONDecodeError:
        return HttpResponse('Invalid JSON', status=400)

    event = payload.get('event')
    data = payload.get('data', {})

    # ─── 3. Route by event ───
    if event == 'charge.success':
        return _handle_charge_success(data)

    if event in ('transfer.success', 'transfer.failed', 'transfer.reversed'):
        return _handle_transfer_event(event, data)

    return HttpResponse('Event ignored', status=200)


def _handle_charge_success(data):
    """charge.success → mark order as paid + create handover records."""
    reference = data.get('reference')
    if not reference:
        return HttpResponse('Missing reference', status=400)

    try:
        payment = Payment.objects.select_related('order').get(reference=reference)
    except Payment.DoesNotExist:
        return HttpResponse('Payment not found', status=404)

    # Idempotency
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

        payment.status = 'success'
        payment.webhook_received = True
        payment.save(update_fields=['status', 'webhook_received'])

        order = payment.order
        order.status = 'paid'
        order.payment_method = 'paystack'
        order.save(update_fields=['status', 'payment_method'])

        # Fulfillment + handover creation + notify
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

            # ✅ CREATE HANDOVER (idempotent)
            ensure_handover(item)

            seller = website.owner
            if seller and seller != order.buyer:
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"💰 Payment received for Order #{order.id} "
                        f"({item.get_type_display()} of '{website.name}'). "
                        f"Amount: ₦{int(payment.amount):,}. "
                        f"Prepare the handover."
                    ),
                    link=f"/orders/{order.id}/handover",
                )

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


def _handle_transfer_event(event, data):
    """transfer.* → update payout status."""
    reference = data.get('reference')
    if not reference:
        return HttpResponse('Missing reference', status=400)

    try:
        payout = Payout.objects.select_related('seller').get(reference=reference)
    except Payout.DoesNotExist:
        return HttpResponse('Payout not found', status=404)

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
                message=f"✅ Payout complete! ₦{int(payout.amount):,} has been sent to your bank.",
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
            payout.status = 'failed'
            payout.paystack_transfer_status = transfer_status
            payout.notes = data.get('reason') or data.get('message', 'Transfer failed.')
            payout.save(update_fields=['status', 'paystack_transfer_status', 'notes'])

            Notification.objects.create(
                recipient=payout.seller,
                message=f"❌ Payout failed. We're reviewing the issue. Reference: {reference}",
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


# ═════════════════════════════════════════════
# 7. PAYSTACK BANKS & ACCOUNT RESOLUTION
# ═════════════════════════════════════════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_banks(request):
    """Return list of Nigerian banks from Paystack."""
    banks = fetch_nigerian_banks()
    return Response(banks) 

@api_view(['GET'])
@permission_classes([IsAdminUser])
def paystack_balance_view(request):
    response = requests.get(
        'https://api.paystack.co/balance',
        headers={'Authorization': f'Bearer {settings.PAYSTACK_PRIVATE_KEY}'},
    )
    data = response.json()

    if not data.get('status'):
        return Response({'error': 'Could not fetch balance'}, status=502)

    # Prefer NGN, fall back to first
    ngn_balance = next(
        (b for b in data['data'] if b['currency'] == 'NGN'),
        data['data'][0] if data['data'] else None,
    )
    if not ngn_balance:
        return Response({'error': 'No balance available'}, status=502)

    return Response({
        'balance': ngn_balance['balance'] / 100,
        'currency': ngn_balance['currency'],
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def resolve_bank_account(request):
    """Resolve account number → account name (Paystack)."""
    account_number = request.data.get('account_number', '').strip()
    bank_code = request.data.get('bank_code', '').strip()

    if not account_number or not bank_code:
        return Response(
            {'error': 'account_number and bank_code are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    account_name = resolve_account_number(account_number, bank_code)

    if not account_name:
        return Response(
            {'error': 'Could not resolve account. Please check the details.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response({'account_name': account_name})


class SellerBankAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            account = BankAccount.objects.get(seller=request.user)
        except BankAccount.DoesNotExist:
            return Response({'bank_account': None})

        return Response({'bank_account': BankAccountSerializer(account).data})

    def post(self, request):
        account_number = request.data.get('account_number', '').strip()
        bank_code = request.data.get('bank_code', '').strip()
        bank_name = request.data.get('bank_name', '').strip()

        if not account_number or not bank_code:
            return Response(
                {'error': 'account_number and bank_code are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        account_name = resolve_account_number(account_number, bank_code)
        if not account_name:
            return Response(
                {'error': 'Could not resolve account. Please check the details.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        recipient_code = create_transfer_recipient(
            name=account_name,
            account_number=account_number,
            bank_code=bank_code,
        )

        if not recipient_code:
            return Response(
                {'error': 'Could not create Paystack recipient. Try again.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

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
            description=f"{'Updated' if not created else 'Added'} bank account "
                        f"({account.bank_name} • {account.account_number})",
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


# ═════════════════════════════════════════════
# 8. SELLER PAYOUT REQUEST
# ═════════════════════════════════════════════
class SellerPayoutRequestView(APIView):
    """
    Seller requests a payout of their available (released-from-escrow) balance.

    Rules enforced:
    - Seller must have a verified bank account
    - No payout already in flight (pending/approved/processing)
    - Amount must be > 0
    - Amount must not exceed (released earnings − already paid − already requested)
    - Earnings are released 7 days after buyer confirms handover
    """
    permission_classes = [IsAuthenticated]

    ESCROW_DAYS = 7

    def post(self, request):
        user = request.user

        # ─────────────────────────────────────────────
        # 1. VERIFY BANK ACCOUNT
        # ─────────────────────────────────────────────
        try:
            bank = BankAccount.objects.get(seller=user, is_verified=True)
        except BankAccount.DoesNotExist:
            return Response(
                {'error': 'Please add a verified bank account first.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ─────────────────────────────────────────────
        # 2. VALIDATE AMOUNT
        # ─────────────────────────────────────────────
        try:
            amount = Decimal(str(request.data.get('amount', 0)))
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid amount.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if amount <= 0:
            return Response(
                {'error': 'Amount must be greater than zero.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ─────────────────────────────────────────────
        # 3. BLOCK IF A PAYOUT IS ALREADY IN FLIGHT
        # ─────────────────────────────────────────────
        existing = Payout.objects.filter(
            seller=user,
            status__in=['pending', 'approved', 'processing'],
        ).exists()

        if existing:
            return Response(
                {'error': 'You already have a payout in progress.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ─────────────────────────────────────────────
        # 4. COMPUTE AVAILABLE BALANCE (respecting escrow)
        # ─────────────────────────────────────────────
        commission_rate = Decimal(str(settings.PLATFORM_COMMISSION_RATE))
        now = timezone.now()
        escrow_cutoff = now - timedelta(days=self.ESCROW_DAYS)

        # Only items whose handover is COMPLETED and released from escrow
        released_items = OrderItem.objects.filter(
            website__owner=user,
            order__status__in=['paid', 'completed'],
            handover__status='completed',
            handover__buyer_confirmed_at__lte=escrow_cutoff,
        ).select_related('order', 'website')

        released_gross = sum(
            (Decimal(str(i.price)) for i in released_items),
            Decimal('0.00'),
        )
        released_net = (released_gross * (1 - commission_rate)).quantize(Decimal('0.01'))

        # Money already committed = paid + in-flight payouts
        committed = Payout.objects.filter(
            seller=user,
            status__in=['paid', 'pending', 'approved', 'processing'],
        ).aggregate(t=Sum('amount'))['t'] or Decimal('0.00')

        available = (released_net - committed).quantize(Decimal('0.01'))
        if available < 0:
            available = Decimal('0.00')

        # ─────────────────────────────────────────────
        # 5. REJECT IF AMOUNT EXCEEDS AVAILABLE
        # ─────────────────────────────────────────────
        if amount > available:
            return Response(
                {
                    'error': (
                        f'Amount exceeds available balance '
                        f'(${available:.2f}). Earnings are held for '
                        f'{self.ESCROW_DAYS} days after the buyer confirms '
                        f'handover before becoming withdrawable.'
                    ),
                    'available': float(available),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ─────────────────────────────────────────────
        # 6. CREATE PAYOUT RECORD
        # ─────────────────────────────────────────────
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

        # ─────────────────────────────────────────────
        # 7. NOTIFY ADMINS
        # ─────────────────────────────────────────────
        for admin_user in User.objects.filter(is_staff=True, is_active=True):
            Notification.objects.create(
                recipient=admin_user,
                message=f"Payout request from {user.username} for ${amount}",
                link="/admin/payouts",
            )

        # ─────────────────────────────────────────────
        # 8. NOTIFY SELLER (confirmation)
        # ─────────────────────────────────────────────
        Notification.objects.create(
            recipient=user,
            message=(
                f"✅ Your payout request for ${amount} has been submitted. "
                f"We'll notify you once it's approved and processed."
            ),
            link="/dashboard/payouts",
        )

        # ─────────────────────────────────────────────
        # 9. AUDIT LOG
        # ─────────────────────────────────────────────
        log_action(
            request=request,
            action='create',
            obj=payout,
            object_type='Payout',
            description=f"Payout requested: ${amount}",
            metadata={
                'amount': float(amount),
                'reference': reference,
                'available_at_request': float(available),
                'released_net': float(released_net),
                'committed_before_request': float(committed),
            },
        )

        # ─────────────────────────────────────────────
        # 10. RESPONSE
        # ─────────────────────────────────────────────
        return Response({
            'message': 'Payout request submitted for review.',
            'payout': PayoutSerializer(payout).data,
            'remaining_available': float(available - amount),
        })
# ═════════════════════════════════════════════
# 9. ADMIN PAYOUTS
# ═════════════════════════════════════════════

class AdminPayoutListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = PayoutSerializer

    def get_queryset(self):
        qs = Payout.objects.select_related('seller', 'approved_by').order_by('-created_at')

        status_filter = self.request.query_params.get('status', '').strip()
        if status_filter:
            qs = qs.filter(status=status_filter)

        return qs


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
                status=status.HTTP_400_BAD_REQUEST,
            )

        snapshot = payout.bank_account_snapshot
        recipient_code = snapshot.get('recipient_code')

        if not recipient_code:
            return Response(
                {'error': 'Bank account recipient missing.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payout.status = 'approved'
        payout.approved_by = request.user
        payout.approved_at = timezone.now()
        payout.save()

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
                status=status.HTTP_400_BAD_REQUEST,
            )

        payout.status = 'processing'
        payout.paystack_transfer_code = result.get('transfer_code', '')
        payout.paystack_transfer_status = result.get('status', '')
        payout.save()

        Notification.objects.create(
            recipient=payout.seller,
            message=f"Your payout of ${payout.amount} is being processed.",
            link="/dashboard/payouts",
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
                status=status.HTTP_400_BAD_REQUEST,
            )

        reason = request.data.get('reason', '').strip()

        payout.status = 'rejected'
        payout.approved_by = request.user
        payout.rejection_reason = reason
        payout.save()

        Notification.objects.create(
            recipient=payout.seller,
            message=f"Your payout request was rejected. Reason: {reason or 'Contact support.'}",
            link="/dashboard/payouts",
        )

        log_action(
            request=request,
            action='update',
            obj=payout,
            object_type='Payout',
            description=f"Payout rejected: ${payout.amount} for {payout.seller.username}",
            metadata={'amount': float(payout.amount), 'reason': reason},
        )

        return Response({
            'message': 'Payout rejected.',
            'payout': PayoutSerializer(payout).data,
        })


# ═════════════════════════════════════════════
# 10. HANDOVER SYSTEM
# ═════════════════════════════════════════════

def ensure_handover(order_item):
    """
    Idempotent: creates a Handover for an OrderItem if missing.
    Called from payment confirmation flows (webhook + verify).
    """
    handover, created = Handover.objects.get_or_create(
        order_item=order_item,
        defaults={'status': 'pending'},
    )
    return handover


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


class HandoverPrepareView(APIView):
    """Seller submits delivery files, notes, credentials, and checklist."""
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
            return Response({'error': 'Handover is already completed.'}, status=400)

        delivery_files = request.data.get('delivery_files', [])
        delivery_notes = request.data.get('delivery_notes', '').strip()
        checklist = request.data.get('checklist', {})
        credentials = request.data.get('credentials', {})

        if not isinstance(delivery_files, list):
            return Response({'error': 'delivery_files must be a list.'}, status=400)

        if not isinstance(checklist, dict):
            return Response({'error': 'checklist must be an object.'}, status=400)

        if not delivery_notes and not delivery_files and not credentials:
            return Response(
                {'error': 'Provide at least files, notes, or credentials.'},
                status=400,
            )

        try:
            encrypted = encrypt_credentials(credentials) if credentials else ''
        except EncryptionError as e:
            return Response({'error': str(e)}, status=400)

        handover.delivery_files = delivery_files
        handover.delivery_notes = delivery_notes
        handover.checklist = checklist
        handover.credentials_encrypted = encrypted
        handover.seller_prepared_at = timezone.now()
        handover.status = 'prepared'
        handover.save()

        Notification.objects.create(
            recipient=item.order.buyer,
            message=(
                f"🎁 Your handover for '{item.website.name}' is ready. "
                f"Review the delivery and confirm receipt."
            ),
            link=f"/orders/{item.order.id}/handover",
        )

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


class HandoverRevealView(APIView):
    """
    Buyer reveals encrypted credentials. Every reveal is audit-logged.

    Suspension guard: If the parent order is an installment purchase
    and the plan has been suspended by the seller (due to overdue
    payments), the reveal is blocked with 403.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_item_id):
        # ─────────────────────────────────────────────
        # 1. Load order item
        # ─────────────────────────────────────────────
        try:
            item = OrderItem.objects.select_related(
                'website', 'order', 'order__buyer'
            ).get(id=order_item_id)
        except OrderItem.DoesNotExist:
            return Response(
                {'error': 'Order item not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        # ─────────────────────────────────────────────
        # 2. Verify buyer
        # ─────────────────────────────────────────────
        if item.order.buyer_id != request.user.id:
            return Response(
                {'error': 'Only the buyer can reveal credentials.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        # ─────────────────────────────────────────────
        # 3. Check for installment suspension (KILL SWITCH)
        # ─────────────────────────────────────────────
        try:
            plan = item.installment_plan
            if plan.suspended_at:
                return Response(
                    {
                        'error': (
                            'Access to credentials is suspended due to '
                            'overdue installment payments. Resume payments '
                            'to restore access.'
                        ),
                        'suspended_at': plan.suspended_at,
                        'suspension_reason': plan.suspension_reason,
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )
        except InstallmentPlan.DoesNotExist:
            # Not an installment purchase — proceed normally
            pass

        # ─────────────────────────────────────────────
        # 4. Load handover
        # ─────────────────────────────────────────────
        try:
            handover = Handover.objects.get(order_item=item)
        except Handover.DoesNotExist:
            return Response(
                {'error': 'Handover not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        # ─────────────────────────────────────────────
        # 5. Ensure handover is in a revealable state
        # ─────────────────────────────────────────────
        if handover.status not in ('prepared', 'completed', 'disputed'):
            return Response(
                {'error': 'Credentials are not available yet.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ─────────────────────────────────────────────
        # 6. Handle empty credentials
        # ─────────────────────────────────────────────
        if not handover.credentials_encrypted:
            return Response({'credentials': []})

        # ─────────────────────────────────────────────
        # 7. Decrypt
        # ─────────────────────────────────────────────
        try:
            creds = decrypt_credentials(handover.credentials_encrypted)
        except EncryptionError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # ─────────────────────────────────────────────
        # 8. Atomic reveal counter increment
        # ─────────────────────────────────────────────
        handover.reveal_count = F('reveal_count') + 1
        handover.last_revealed_at = timezone.now()
        handover.save(update_fields=['reveal_count', 'last_revealed_at'])
        handover.refresh_from_db()

        # ─────────────────────────────────────────────
        # 9. Audit log
        # ─────────────────────────────────────────────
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

        # ─────────────────────────────────────────────
        # 10. Response
        # ─────────────────────────────────────────────
        return Response({
            'credentials': [
                {
                    'key': k,
                    'label': v.get('label', k),
                    'value': v.get('value', ''),
                }
                for k, v in creds.items()
            ],
            'reveal_count': handover.reveal_count,
        })

class HandoverConfirmView(APIView):
    """Buyer confirms the handover. Starts the 7-day escrow timer."""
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

        handover.status = 'completed'
        handover.buyer_confirmed_at = now
        handover.save(update_fields=['status', 'buyer_confirmed_at'])

        order = item.order
        # Mark the order completed only if ALL items have completed handovers
        all_done = all(
            hasattr(i, 'handover') and i.handover.status == 'completed'
            for i in order.items.all()
        )
        if all_done:
            order.status = 'completed'
            order.completed_at = now
            order.save(update_fields=['status', 'completed_at'])

        seller = item.website.owner
        Notification.objects.create(
            recipient=seller,
            message=(
                f"✅ {item.order.buyer.username} confirmed receipt of "
                f"'{item.website.name}'. Payout will be available in 7 days."
            ),
            link=f"/orders/{item.order.id}/handover",
        )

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


class HandoverDisputeView(APIView):
    """Buyer disputes the handover. Notifies seller + admins."""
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

        if handover.status != 'prepared':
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

        Notification.objects.create(
            recipient=item.website.owner,
            message=(
                f"⚠️ {item.order.buyer.username} disputed the handover of "
                f"'{item.website.name}'. Please review their concern."
            ),
            link=f"/orders/{item.order.id}/handover",
        )

        for admin_user in User.objects.filter(is_staff=True, is_active=True):
            Notification.objects.create(
                recipient=admin_user,
                message=(
                    f"🚨 Dispute raised on Order #{item.order.id} — "
                    f"'{item.website.name}'"
                ),
                link="/admin/disputes",
            )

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


# ═════════════════════════════════════════════
# ADMIN — OVERVIEW
# ═════════════════════════════════════════════

class AdminOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        commission_rate = float(settings.PLATFORM_COMMISSION_RATE)

        total_users = User.objects.count()
        total_sellers = User.objects.filter(is_seller=True).count()
        total_buyers = User.objects.filter(is_buyer=True).count()
        total_staff = User.objects.filter(is_staff=True).count()
        active_users = User.objects.filter(is_active=True).count()

        total_listings = Website.objects.count()
        available_listings = Website.objects.filter(is_available=True, status='available').count()
        sold_listings = Website.objects.filter(status='sold').count()
        rented_listings = Website.objects.filter(status='rented').count()
        installment_listings = Website.objects.filter(status='installment').count()

        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status='pending').count()
        paid_orders = Order.objects.filter(status='paid').count()
        completed_orders = Order.objects.filter(status='completed').count()
        cancelled_orders = Order.objects.filter(status='cancelled').count()

        paid_qs = Order.objects.filter(status__in=['paid', 'completed'])
        gross_revenue = paid_qs.aggregate(t=Sum('total_amount'))['t'] or 0
        gross_revenue = float(gross_revenue)
        platform_commission = gross_revenue * commission_rate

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


class AdminOrderListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = Order.objects.select_related('buyer').order_by('-created_at')

        status_param = request.query_params.get('status', '').strip()
        if status_param:
            qs = qs.filter(status=status_param)

        search = request.query_params.get('search', '').strip()
        if search:
            if search.isdigit():
                qs = qs.filter(Q(id=int(search)) | Q(buyer__username__icontains=search))
            else:
                qs = qs.filter(buyer__username__icontains=search)

        data = [
            {
                'id': o.id,
                'buyer_id': o.buyer.id if o.buyer else None,
                'buyer_username': o.buyer.username if o.buyer else None,
                'status': o.status,
                'total_amount': float(o.total_amount),
                'currency': o.currency,
                'payment_method': o.payment_method,
                'created_at': o.created_at,
                'updated_at': o.updated_at,
            }
            for o in qs[:200]
        ]
        return Response(data)


# ═════════════════════════════════════════════
# ADMIN — DISPUTES
# ═════════════════════════════════════════════

class AdminDisputeListView(APIView):
    """
    Lists handovers in the 'disputed' state, plus recently resolved ones.
    Sorted by dispute age (oldest first) for urgency.
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        # Active disputes (need action)
        disputed = Handover.objects.filter(
            status='disputed'
        ).select_related(
            'order_item__order__buyer',
            'order_item__website__owner',
            'order_item__website',
        ).order_by('dispute_raised_at')

        # Recently resolved (for reference)
        recently_resolved = Handover.objects.filter(
            status__in=['completed', 'cancelled'],
            resolution__in=['release', 'refund', 'split'],
            resolved_at__isnull=False,
        ).select_related(
            'order_item__order__buyer',
            'order_item__website__owner',
            'resolved_by',
        ).order_by('-resolved_at')[:20]

        return Response({
            'active': HandoverAdminSerializer(disputed, many=True).data,
            'recently_resolved': HandoverAdminSerializer(recently_resolved, many=True).data,
            'active_count': disputed.count(),
        })


class AdminDisputeDetailView(APIView):
    """
    Full detail of a single disputed handover.
    """
    permission_classes = [IsAdminUser]

    def get(self, request, handover_id):
        try:
            handover = Handover.objects.select_related(
                'order_item__order__buyer',
                'order_item__website__owner',
                'order_item__website',
                'resolved_by',
            ).get(id=handover_id)
        except Handover.DoesNotExist:
            return Response(
                {'error': 'Handover not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(HandoverAdminSerializer(handover).data)


class AdminDisputeResolveView(APIView):
    """
    Admin resolves a dispute.

    Two outcomes:
    - 'release' → buyer's dispute rejected, funds released to seller
      (handover becomes completed, escrow clock starts from now)
    - 'refund'  → buyer refunded via Paystack, handover cancelled,
      order item marked refunded, seller notified

    Both outcomes notify buyer + seller with the admin's decision text.
    """
    permission_classes = [IsAdminUser]

    def post(self, request, handover_id):
        try:
            handover = Handover.objects.select_related(
                'order_item__order__buyer',
                'order_item__website__owner',
                'order_item__website',
                'order_item__order',
            ).get(id=handover_id)
        except Handover.DoesNotExist:
            return Response(
                {'error': 'Handover not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        if handover.status != 'disputed':
            return Response(
                {'error': f'Handover is not disputed (status: {handover.status}).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = DisputeResolveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        resolution = serializer.validated_data['resolution']
        admin_decision = serializer.validated_data['admin_decision'].strip()
        resolution_notes = serializer.validated_data.get('resolution_notes', '').strip()

        now = timezone.now()
        item = handover.order_item
        order = item.order
        buyer = order.buyer
        seller = item.website.owner

        # ═══════════════════════════════════════
        # RELEASE TO SELLER
        # ═══════════════════════════════════════
        if resolution == 'release':
            with transaction.atomic():
                # Handover becomes completed — escrow clock starts NOW
                handover.status = 'completed'
                handover.buyer_confirmed_at = now  # start escrow countdown
                handover.resolved_by = request.user
                handover.resolved_at = now
                handover.resolution = 'release'
                handover.resolution_notes = resolution_notes
                handover.admin_decision = admin_decision
                handover.save()

                # Check if the whole order can be completed
                all_done = all(
                    hasattr(i, 'handover') and i.handover.status == 'completed'
                    for i in order.items.all()
                )
                if all_done:
                    order.status = 'completed'
                    order.completed_at = now
                    order.save(update_fields=['status', 'completed_at'])

                # Notify buyer
                Notification.objects.create(
                    recipient=buyer,
                    message=(
                        f"⚖️ Dispute resolved — {item.website.name}. "
                        f"Decision: Released to seller. {admin_decision[:200]}"
                    ),
                    link=f"/orders/{order.id}/handover",
                )

                # Notify seller
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"⚖️ Dispute resolved in your favor for "
                        f"'{item.website.name}'. {admin_decision[:200]} "
                        f"Earnings will be available in 7 days."
                    ),
                    link=f"/orders/{order.id}/handover",
                )

                log_action(
                    request=request,
                    action='update',
                    obj=handover,
                    object_type='Handover',
                    description=(
                        f"Admin resolved dispute: released to seller "
                        f"({item.website.name})"
                    ),
                    metadata={
                        'order_id': order.id,
                        'handover_id': handover.id,
                        'resolution': 'release',
                        'admin_decision': admin_decision[:500],
                    },
                )

            return Response({
                'message': 'Dispute resolved — funds released to seller.',
                'handover': HandoverAdminSerializer(handover).data,
            })

        # ═══════════════════════════════════════
        # REFUND BUYER
        # ═══════════════════════════════════════
        if resolution == 'refund':
            # ─── Find original payment ───
            try:
                payment = Payment.objects.get(
                    order=order,
                    status='success',
                )
            except Payment.DoesNotExist:
                return Response(
                    {'error': 'No successful payment found for this order — cannot refund.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # ─── Call Paystack refund API ───
            refund_result = self._initiate_paystack_refund(
                payment=payment,
                amount_naira=float(payment.amount),
                reason=f"Dispute resolution — Order #{order.id}",
            )

            if not refund_result.get('success'):
                return Response(
                    {
                        'error': (
                            f"Paystack refund failed: "
                            f"{refund_result.get('error', 'Unknown error')}"
                        )
                    },
                    status=status.HTTP_502_BAD_GATEWAY,
                )

            with transaction.atomic():
                # Handover → cancelled (this dispute ended in a refund)
                handover.status = 'cancelled'
                handover.resolved_by = request.user
                handover.resolved_at = now
                handover.resolution = 'refund'
                handover.resolution_notes = resolution_notes
                handover.admin_decision = admin_decision
                handover.refund_amount = item.price
                handover.save()

                # Mark payment as refunded
                payment.status = 'refunded'
                payment.save(update_fields=['status'])

                # Mark order as refunded
                order.status = 'refunded'
                order.save(update_fields=['status'])

                # Free up the website back to marketplace
                website = item.website
                if item.type == 'purchase':
                    website.status = 'available'
                    website.is_available = True
                elif item.type == 'rental':
                    website.status = 'available'
                elif item.type == 'installment':
                    website.status = 'available'
                website.save()

                # Notify buyer
                Notification.objects.create(
                    recipient=buyer,
                    message=(
                        f"💸 Refund processed for '{item.website.name}'. "
                        f"₦{int(payment.amount):,} will be returned to your "
                        f"original payment method within 5–10 business days. "
                        f"{admin_decision[:200]}"
                    ),
                    link=f"/orders/{order.id}",
                )

                # Notify seller
                Notification.objects.create(
                    recipient=seller,
                    message=(
                        f"⚖️ Dispute resolved — buyer refunded for "
                        f"'{item.website.name}'. {admin_decision[:200]}"
                    ),
                    link=f"/orders/{order.id}/handover",
                )

                log_action(
                    request=request,
                    action='update',
                    obj=handover,
                    object_type='Handover',
                    description=(
                        f"Admin resolved dispute: refunded buyer "
                        f"({item.website.name})"
                    ),
                    metadata={
                        'order_id': order.id,
                        'handover_id': handover.id,
                        'resolution': 'refund',
                        'refund_amount': float(item.price),
                        'paystack_refund_ref': refund_result.get('refund_reference'),
                        'admin_decision': admin_decision[:500],
                    },
                )

            return Response({
                'message': 'Dispute resolved — buyer refunded.',
                'handover': HandoverAdminSerializer(handover).data,
                'refund_reference': refund_result.get('refund_reference'),
            })

        return Response(
            {'error': f'Unknown resolution: {resolution}'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # ─────────────────────────────────────────────
    # PAYSTACK REFUND HELPER
    # ─────────────────────────────────────────────
    def _initiate_paystack_refund(self, payment, amount_naira, reason=''):
        """
        Call Paystack refund API.
        Returns {'success': True, 'refund_reference': ...} or {'success': False, 'error': ...}
        """
        try:
            response = requests.post(
                'https://api.paystack.co/refund',
                json={
                    'transaction': payment.reference,
                    'amount': int(round(amount_naira * 100)),  # kobo
                    'reason': reason[:100],
                    'merchant_note': reason[:100],
                    'customer_note': 'Dispute resolution refund from WebVault.',
                },
                headers={
                    'Authorization': f'Bearer {settings.PAYSTACK_PRIVATE_KEY}',
                    'Content-Type': 'application/json',
                },
                timeout=30,
            )
            data = response.json()

            if data.get('status'):
                return {
                    'success': True,
                    'refund_reference': data['data'].get('id'),
                    'refund_status': data['data'].get('status'),
                }

            return {
                'success': False,
                'error': data.get('message', 'Refund rejected by Paystack.'),
            }

        except requests.RequestException as e:
            return {'success': False, 'error': str(e)}


# ═════════════════════════════════════════════
# INSTALLMENT DEFAULT / KILL SWITCH
# ═════════════════════════════════════════════

class InstallmentDefaultStatusView(APIView):
    """
    Returns the current default status for a specific installment plan.
    Auto-detects overdue state on every call.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, plan_id):
        try:
            plan = InstallmentPlan.objects.select_related(
                'order_item__website__owner',
                'order_item__order__buyer',
            ).get(id=plan_id)
        except InstallmentPlan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        user = request.user
        is_buyer = plan.order_item.order.buyer_id == user.id
        is_seller = plan.order_item.website.owner_id == user.id
        is_admin = user.is_staff

        if not (is_buyer or is_seller or is_admin):
            return Response({'error': 'Not authorized.'}, status=403)

        # Auto-detect overdue
        default_case = detect_overdue_installments(plan)

        if not default_case:
            return Response({
                'status': 'healthy',
                'default_case': None,
            })

        return Response({
            'status': default_case.status,
            'default_case': {
                'id': default_case.id,
                'status': default_case.status,
                'overdue_since': default_case.overdue_since,
                'grace_expires_at': default_case.grace_expires_at,
                'suspended_at': default_case.suspended_at,
                'restoration_deadline': default_case.restoration_deadline,
                'terminated_at': default_case.terminated_at,
                'suspension_reason': default_case.suspension_reason,
                'total_paid_at_termination': (
                    float(default_case.total_paid_at_termination)
                    if default_case.total_paid_at_termination else None
                ),
                'refund_issued': (
                    float(default_case.refund_issued)
                    if default_case.refund_issued else None
                ),
            },
        })


class SellerSuspendAccessView(APIView):
    """
    Seller clicks the kill switch.
    - Marks the plan as suspended
    - Buyer loses access to handover credentials
    - Buyer gets 30 days to restore
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, plan_id):
        try:
            plan = InstallmentPlan.objects.select_related(
                'order_item__website__owner',
                'order_item__order__buyer',
                'order_item__website',
            ).get(id=plan_id)
        except InstallmentPlan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        if plan.order_item.website.owner_id != request.user.id:
            return Response(
                {'error': 'Only the seller can suspend access.'},
                status=403,
            )

        try:
            default_case = plan.default_case
        except InstallmentDefault.DoesNotExist:
            return Response(
                {'error': 'No default case exists for this plan.'},
                status=400,
            )

        if default_case.status != 'grace_expired':
            return Response(
                {
                    'error': (
                        f'Cannot suspend — status is "{default_case.status}". '
                        f'Wait for grace period to expire.'
                    )
                },
                status=400,
            )

        reason = request.data.get('reason', '').strip()
        if not reason:
            return Response(
                {'error': 'A suspension reason is required.'},
                status=400,
            )

        now = timezone.now()

        with transaction.atomic():
            # Update the default case
            default_case.status = 'suspended'
            default_case.suspended_at = now
            default_case.restoration_deadline = now + timedelta(
                days=RESTORATION_WINDOW_DAYS
            )
            default_case.suspended_by = request.user
            default_case.suspension_reason = reason[:2000]
            default_case.save()

            # Update the plan
            plan.suspended_at = now
            plan.suspension_reason = reason[:2000]
            plan.save(update_fields=['suspended_at', 'suspension_reason'])

            # Notify buyer
            Notification.objects.create(
                recipient=plan.order_item.order.buyer,
                message=(
                    f"🚫 Access suspended for '{plan.order_item.website.name}'. "
                    f"Reason: {reason[:200]}. "
                    f"You have {RESTORATION_WINDOW_DAYS} days to resume payments "
                    f"and restore access."
                ),
                link=f"/buyer/installments",
            )

            # Log it
            log_action(
                request=request,
                action='suspend',
                obj=plan,
                object_type='InstallmentPlan',
                description=(
                    f"Seller suspended access for '{plan.order_item.website.name}'"
                ),
                metadata={
                    'plan_id': plan.id,
                    'reason': reason[:500],
                    'restoration_deadline': default_case.restoration_deadline.isoformat(),
                },
            )

        return Response({
            'message': 'Access suspended. Buyer has 30 days to restore.',
            'default_case': {
                'status': default_case.status,
                'suspended_at': default_case.suspended_at,
                'restoration_deadline': default_case.restoration_deadline,
            },
        })


class SellerRestoreAccessView(APIView):
    """
    Seller (or admin) restores access after the buyer pays an overdue amount.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, plan_id):
        try:
            plan = InstallmentPlan.objects.select_related(
                'order_item__website__owner',
                'order_item__order__buyer',
                'order_item__website',
            ).get(id=plan_id)
        except InstallmentPlan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        # Only seller or admin
        is_seller = plan.order_item.website.owner_id == request.user.id
        is_admin = request.user.is_staff
        if not (is_seller or is_admin):
            return Response({'error': 'Not authorized.'}, status=403)

        try:
            default_case = plan.default_case
        except InstallmentDefault.DoesNotExist:
            return Response(
                {'error': 'No default case exists.'},
                status=400,
            )

        if default_case.status != 'suspended':
            return Response(
                {'error': f'Cannot restore — status is "{default_case.status}".'},
                status=400,
            )

        now = timezone.now()

        with transaction.atomic():
            default_case.status = 'resolved'
            default_case.resolved_at = now
            default_case.save()

            plan.suspended_at = None
            plan.suspension_reason = ''
            plan.save(update_fields=['suspended_at', 'suspension_reason'])

            # Mark overdue payment(s) back to pending
            plan.payments.filter(status='overdue').update(status='pending')

            # Notify buyer
            Notification.objects.create(
                recipient=plan.order_item.order.buyer,
                message=(
                    f"✅ Access restored for '{plan.order_item.website.name}'. "
                    f"Thank you for resuming payments."
                ),
                link=f"/buyer/installments",
            )

            log_action(
                request=request,
                action='activate',
                obj=plan,
                object_type='InstallmentPlan',
                description=(
                    f"Access restored for '{plan.order_item.website.name}'"
                ),
                metadata={'plan_id': plan.id},
            )

        return Response({'message': 'Access restored.'})

class SellerInstallmentDefaultsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cases = InstallmentDefault.objects.filter(
            plan__order_item__website__owner=request.user,
            status__in=['overdue', 'grace_expired', 'suspended'],
        ).select_related(
            'plan__order_item__order__buyer',
            'plan__order_item__website',
        ).order_by('grace_expires_at')

        data = [
            {
                'id': c.id,
                'plan_id': c.plan.id,
                'website_name': c.plan.order_item.website.name,
                'buyer_username': c.plan.order_item.order.buyer.username,
                'status': c.status,
                'overdue_since': c.overdue_since,
                'grace_expires_at': c.grace_expires_at,
                'suspended_at': c.suspended_at,
                'restoration_deadline': c.restoration_deadline,
            }
            for c in cases
        ]
        return Response(data)
