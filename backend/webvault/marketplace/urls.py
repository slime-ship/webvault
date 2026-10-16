from django.urls import path

from .views import *


urlpatterns = [
    path('sellers/', SellerListView.as_view(), name='seller-list'),
    path(
            'sellers/<str:username>/',
            SellerProfileView.as_view(),
            name='seller-profile'
    ),
    path(
        'websites/',
        WebsiteListView.as_view(),
        name='website-list'
    ), 
    path(
        'reviews/recent/',
        RecentReviewsView.as_view(),
        name='recent-reviews'
    ),

    path(
        'websites/<int:pk>/',
        WebsiteDetailView.as_view(),
        name='website-detail'
    ),

    path(
        'my-websites/',
        MyWebsiteListView.as_view(),
        name='my-websites'
    ),

    path(
        'my-websites/<int:pk>/',
        SellerWebsiteDetailView.as_view(),
        name='seller-website-detail'
    ),

    path(
        'dashboard/stats/',
        DashboardStatsView.as_view(),
        name='dashboard-stats'
    ),

    # NEW: marketplace filter metadata
    path(
        'marketplace/meta/',
        MarketplaceMetaView.as_view(),
        name='marketplace-meta'
    ),
    path('admin/listings/', AdminListingListView.as_view(), name='admin-listings'),
    path('admin/listings/<int:pk>/toggle-available/', AdminListingToggleAvailableView.as_view(), name='admin-listing-toggle-available'),
    path('admin/listings/<int:pk>/toggle-featured/', AdminListingToggleFeaturedView.as_view(), name='admin-listing-toggle-featured'),
    path('admin/listings/<int:pk>/delete/', AdminListingDeleteView.as_view(), name='admin-listing-delete'),
    

    # Reviews
    path('reviews/', ReviewCreateView.as_view(), name='review-create'),
    path('reviews/<int:pk>/reply/', ReviewReplyView.as_view(), name='review-reply'),
    path('sellers/<str:username>/reviews/', SellerReviewsView.as_view(), name='seller-reviews'),

    # Eligibility check
    path(
        'order-items/<int:order_item_id>/review-eligibility/',
        OrderItemReviewEligibilityView.as_view(),
        name='review-eligibility'
    ),
]
