from django.urls import path
from .views import *

urlpatterns = [
    # Order endpoints
    path('orders/', OrderListView.as_view(), name='order-list'),
    path('orders/create/', OrderCreateView.as_view(), name='order-create'),
    path('orders/<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
    path('orders/<int:pk>/delete/', OrderDeleteView.as_view(), name='order-delete'),
    path(
        'order-items/<int:order_item_id>/handover/',
        HandoverDetailView.as_view(),
        name='handover-detail',
    ),
    path(
        'order-items/<int:order_item_id>/handover/prepare/',
        HandoverPrepareView.as_view(),
        name='handover-prepare',
    ),
    path('seller/installment-defaults/', SellerInstallmentDefaultsView.as_view(), name='seller-installment-defaults', ),
    
    path(
        'order-items/<int:order_item_id>/handover/reveal/',
        HandoverRevealView.as_view(),
        name='handover-reveal',
    ), 
    path(
        'admin/paystack-balance/',
        paystack_balance_view,
        name='admin-paystack-balance',
    ),
    path(
        'order-items/<int:order_item_id>/handover/confirm/',
        HandoverConfirmView.as_view(),
        name='handover-confirm',
    ),
    path(
        'order-items/<int:order_item_id>/handover/dispute/',
        HandoverDisputeView.as_view(),
        name='handover-dispute',
    ),
    path(
        'installments/<int:plan_id>/default-status/',
        InstallmentDefaultStatusView.as_view(),
        name='installment-default-status',
    ),
    path(
        'installments/<int:plan_id>/suspend/',
        SellerSuspendAccessView.as_view(),
        name='installment-suspend',
    ),
    path(
        'installments/<int:plan_id>/restore/',
        SellerRestoreAccessView.as_view(),
        name='installment-restore',
    ),
    
    # Buyer dashboard endpoints
    path('buyer/dashboard/stats/', BuyerDashboardStatsView.as_view(), name='buyer-dashboard-stats'),
    path('buyer/purchases/', BuyerPurchasesView.as_view(), name='buyer-purchases'),
    path('buyer/rentals/', BuyerRentalsView.as_view(), name='buyer-rentals'),
    path('buyer/installments/', BuyerInstallmentsView.as_view(), name='buyer-installments'),
    path('buyer/orders/', BuyerOrdersView.as_view(), name='buyer-orders'),

    path('orders/<int:order_id>/initialize-payment/', initialize_payment, name='initialize-payment'),
    path('payments/verify/<str:reference>/', verify_payment, name='verify-payment'),
    path('paystack-webhook/', paystack_webhook, name='paystack-webhook'),
    path('exchange-rate/', exchange_rate_view, name='exchange-rate'),
    path('admin/overview/', AdminOverviewView.as_view(), name='admin-overview'),
    path('admin/orders/', AdminOrderListView.as_view(), name='admin-orders'), 
    path(
        'admin/disputes/',
        AdminDisputeListView.as_view(),
        name='admin-disputes',
    ),
    path(
        'admin/disputes/<int:handover_id>/',
        AdminDisputeDetailView.as_view(),
        name='admin-dispute-detail',
    ),
    path(
        'admin/disputes/<int:handover_id>/resolve/',
        AdminDisputeResolveView.as_view(),
        name='admin-dispute-resolve',
    ),
    path('seller/notifications/', SellerNotificationListView.as_view(), name='seller-notifications'),
    path('seller/earnings/', SellerEarningsView.as_view(), name='seller-earnings'),
    path('seller/payouts/', SellerPayoutListView.as_view(), name='seller-payouts'),
    path('seller/notifications/<int:pk>/mark-read/', SellerNotificationMarkReadView.as_view(), name='notification-mark-read'),

        # Bank & Paystack helpers
    path('paystack/banks/', list_banks, name='paystack-banks'),
    path('paystack/resolve-account/', resolve_bank_account, name='resolve-account'),

    # Seller bank & payouts
    path('seller/bank-account/', SellerBankAccountView.as_view(), name='seller-bank-account'),
    path('seller/payouts/', SellerPayoutListView.as_view(), name='seller-payouts'),
    path('seller/payouts/request/', SellerPayoutRequestView.as_view(), name='seller-payout-request'),

    # Admin payouts
    path('admin/payouts/', AdminPayoutListView.as_view(), name='admin-payouts'),
    path('admin/payouts/<int:pk>/approve/', AdminPayoutApproveView.as_view(), name='admin-payout-approve'),
    path('admin/payouts/<int:pk>/reject/', AdminPayoutRejectView.as_view(), name='admin-payout-reject'),
]
