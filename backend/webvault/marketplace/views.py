# ─────────────────────────────────────────────
# STDLIB / DJANGO
# ─────────────────────────────────────────────
from django.contrib.auth import get_user_model
from django.db.models import Sum, Q, Min, Max, Avg, Count
from django.shortcuts import get_object_or_404
from django.utils import timezone

# ─────────────────────────────────────────────
# DRF
# ─────────────────────────────────────────────
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

# ─────────────────────────────────────────────
# LOCAL
# ─────────────────────────────────────────────
from audit.utils import log_action
from orders.models import OrderItem, Notification

from .models import Website, Review
from .serializers import (
    WebsiteSerializer,
    ReviewSerializer,
    ReviewCreateSerializer,
)


# ==========================================================================
# PUBLIC MARKETPLACE — search / filter / sort
# ==========================================================================
# ==========================================================================
# PUBLIC SELLERS LIST
# ==========================================================================

class SellerListView(APIView):
    """
    Public list of all sellers with at least one active listing.
    Sorted by rating (highest first), then by listing count.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        User = get_user_model()

        # Sellers who have at least one active listing
        sellers = User.objects.filter(
            is_seller=True,
            websites__is_available=True,
            websites__status='available',
        ).distinct()

        # Optional search
        search = request.query_params.get('search', '').strip()
        if search:
            sellers = sellers.filter(username__icontains=search)

        data = []
        for seller in sellers:
            listing_count = Website.objects.filter(
                owner=seller,
                is_available=True,
                status='available',
            ).count()

            ratings = Review.objects.filter(seller=seller).aggregate(
                avg=Avg('rating'),
                count=Count('id'),
            )
            average = round(ratings['avg'] or 0, 2)
            review_count = ratings['count'] or 0

            data.append({
                'username': seller.username,
                'bio': seller.bio,
                'location': seller.location,
                'date_joined': seller.date_joined,
                'is_staff': seller.is_staff,
                'average_rating': average,
                'review_count': review_count,
                'listing_count': listing_count,
            })

        # Sort: rating desc, then listing count desc
        data.sort(
            key=lambda s: (s['average_rating'], s['listing_count']),
            reverse=True,
        )

        return Response(data)

# --------------------------------------------------------------------------
# PUBLIC — RECENT REVIEWS (for landing page testimonials)
# --------------------------------------------------------------------------

class RecentReviewsView(generics.ListAPIView):
    """
    Returns the most recent reviews left by real buyers.
    Only includes reviews with actual text (no empty star-only reviews).
    Public endpoint — no auth required.
    """
    permission_classes = [AllowAny]
    serializer_class = ReviewSerializer

    def get_queryset(self):
        return (
            Review.objects
            .select_related('buyer', 'seller', 'order_item__website')
            .exclude(comment='')
            .order_by('-created_at')[:6]
        )

class WebsiteListView(generics.ListCreateAPIView):
    serializer_class = WebsiteSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        queryset = Website.objects.filter(
            is_available=True,
            status='available',
        )

        # Search
        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(short_description__icontains=search) |
                Q(technology__icontains=search) |
                Q(features__icontains=search)
            )

        # Category
        category = self.request.query_params.get('category', '').strip()
        if category and category != 'All':
            queryset = queryset.filter(category=category)

        # Technology
        technology = self.request.query_params.get('technology', '').strip()
        if technology:
            queryset = queryset.filter(technology__icontains=technology)

        # Price range
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            try:
                queryset = queryset.filter(buy_price__gte=float(min_price))
            except ValueError:
                pass
        if max_price:
            try:
                queryset = queryset.filter(buy_price__lte=float(max_price))
            except ValueError:
                pass

        # Featured
        featured = self.request.query_params.get('featured')
        if featured and featured.lower() in ('true', '1', 'yes'):
            queryset = queryset.filter(is_featured=True)

        # Sorting
        sort = self.request.query_params.get('sort', 'newest')
        sort_map = {
            'newest':     ['-is_featured', '-created_at'],
            'oldest':     ['created_at'],
            'price_low':  ['buy_price'],
            'price_high': ['-buy_price'],
            'name_asc':   ['name'],
            'name_desc':  ['-name'],
        }
        queryset = queryset.order_by(
            *sort_map.get(sort, ['-is_featured', '-created_at'])
        )

        return queryset

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    def perform_create(self, serializer):
        website = serializer.save(owner=self.request.user)
        log_action(
            request=self.request,
            action='create',
            obj=website,
            description=f"Created website '{website.name}'",
            metadata={
                'price': float(website.buy_price),
                'currency': website.currency,
            },
        )


# ==========================================================================
# MARKETPLACE METADATA (filter dropdowns)
# ==========================================================================

class MarketplaceMetaView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        available = Website.objects.filter(
            is_available=True,
            status='available',
        )

        categories = list(
            available
            .values_list('category', flat=True)
            .distinct()
            .order_by('category')
        )

        tech_set = set()
        for tech_str in available.values_list('technology', flat=True):
            if tech_str:
                for t in tech_str.split(','):
                    t = t.strip()
                    if t:
                        tech_set.add(t)
        technologies = sorted(tech_set)

        price_range = available.aggregate(
            min_price=Min('buy_price'),
            max_price=Max('buy_price'),
        )

        return Response({
            'categories': categories,
            'technologies': technologies,
            'price_range': {
                'min': float(price_range['min_price'] or 0),
                'max': float(price_range['max_price'] or 10000),
            },
        })


# ==========================================================================
# PUBLIC WEBSITE DETAIL
# ==========================================================================

class WebsiteDetailView(generics.RetrieveAPIView):
    """
    Public view of a single listing.

    - Available listings are visible to everyone.
    - The owner can always see their own listing, even if
      sold / rented / installment / unavailable.
    """
    serializer_class = WebsiteSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        user = self.request.user

        base = Website.objects.all()

        if user.is_authenticated:
            return base.filter(
                Q(is_available=True, status='available') | Q(owner=user)
            )

        return base.filter(is_available=True, status='available')


# ==========================================================================
# SELLER — MY WEBSITES
# ==========================================================================

class MyWebsiteListView(generics.ListAPIView):
    serializer_class = WebsiteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Website.objects.filter(
            owner=self.request.user
        ).order_by('-created_at')


# ==========================================================================
# SELLER — VIEW / UPDATE / DELETE OWN WEBSITE
# ==========================================================================

class SellerWebsiteDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = WebsiteSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return Website.objects.filter(owner=self.request.user)

    # ─────────── UPDATE ───────────
    def perform_update(self, serializer):
        website = self.get_object()

        if website.has_paid_orders():
            raise PermissionDenied(
                "This website has been sold/rented/installment-paid "
                "and cannot be edited."
            )

        old_values = {
            'name': website.name,
            'category': website.category,
            'buy_price': float(website.buy_price),
            'installment_price': float(website.installment_price),
            'rental_price': float(website.rental_price),
            'currency': website.currency,
            'status': website.status,
            'is_featured': website.is_featured,
            'is_available': website.is_available,
        }

        updated = serializer.save()

        new_values = {
            'name': updated.name,
            'category': updated.category,
            'buy_price': float(updated.buy_price),
            'installment_price': float(updated.installment_price),
            'rental_price': float(updated.rental_price),
            'currency': updated.currency,
            'status': updated.status,
            'is_featured': updated.is_featured,
            'is_available': updated.is_available,
        }

        changed_fields = {
            field: {'from': old_values[field], 'to': new_values[field]}
            for field in old_values
            if old_values[field] != new_values[field]
        }

        log_action(
            request=self.request,
            action='update',
            obj=updated,
            description=f"Updated website '{updated.name}'",
            metadata={
                'changed_fields': changed_fields,
                'fields_count': len(changed_fields),
            },
        )

    # ─────────── DELETE ───────────
    def perform_destroy(self, instance):
        if instance.has_paid_orders():
            raise PermissionDenied(
                "This website has been sold/rented/installment-paid "
                "and cannot be deleted."
            )

        snapshot = {
            'name': instance.name,
            'category': instance.category,
            'buy_price': float(instance.buy_price),
            'installment_price': float(instance.installment_price),
            'rental_price': float(instance.rental_price),
            'currency': instance.currency,
            'status': instance.status,
            'is_featured': instance.is_featured,
            'is_available': instance.is_available,
        }

        instance_id = instance.id
        instance_name = instance.name
        instance.delete()

        log_action(
            request=self.request,
            action='delete',
            object_type='Website',
            object_id=instance_id,
            description=f"Deleted website '{instance_name}'",
            metadata={'snapshot': snapshot},
        )


# ==========================================================================
# DASHBOARD STATS
# ==========================================================================

class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        websites = Website.objects.filter(owner=request.user)

        portfolio_by_currency = list(
            websites
            .values('currency')
            .annotate(total=Sum('buy_price'))
            .order_by('currency')
        )

        return Response({
            'total_websites': websites.count(),
            'available_websites': websites.filter(status='available').count(),
            'sold_websites': websites.filter(status='sold').count(),
            'rented_websites': websites.filter(status='rented').count(),
            'installment_websites': websites.filter(status='installment').count(),
            'unavailable_websites': websites.filter(status='unavailable').count(),
            'portfolio_by_currency': portfolio_by_currency,
        })


# ==========================================================================
# ADMIN — LISTINGS
# ==========================================================================

class AdminListingListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = Website.objects.all().order_by('-created_at')

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(owner__username__icontains=search)
            )

        status_param = request.query_params.get('status', '').strip()
        if status_param:
            qs = qs.filter(status=status_param)

        category = request.query_params.get('category', '').strip()
        if category:
            qs = qs.filter(category=category)

        available = request.query_params.get('available', '').strip()
        if available == 'true':
            qs = qs.filter(is_available=True)
        elif available == 'false':
            qs = qs.filter(is_available=False)

        data = [
            {
                'id': w.id,
                'name': w.name,
                'category': w.category,
                'owner_id': w.owner.id if w.owner else None,
                'owner_username': w.owner.username if w.owner else None,
                'buy_price': float(w.buy_price),
                'currency': w.currency,
                'status': w.status,
                'is_featured': w.is_featured,
                'is_available': w.is_available,
                'created_at': w.created_at,
            }
            for w in qs
        ]
        return Response(data)


class AdminListingToggleAvailableView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        website = get_object_or_404(Website, pk=pk)
        website.is_available = not website.is_available
        website.save()

        log_action(
            request=request,
            action='update',
            obj=website,
            description=(
                f"{'Unhid' if website.is_available else 'Hid'} "
                f"listing '{website.name}'"
            ),
        )
        return Response({'is_available': website.is_available})


class AdminListingToggleFeaturedView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        website = get_object_or_404(Website, pk=pk)
        website.is_featured = not website.is_featured
        website.save()

        log_action(
            request=request,
            action='feature' if website.is_featured else 'unfeature',
            obj=website,
            description=(
                f"{'Featured' if website.is_featured else 'Unfeatured'} "
                f"listing '{website.name}'"
            ),
        )
        return Response({'is_featured': website.is_featured})


class AdminListingDeleteView(APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, pk):
        website = get_object_or_404(Website, pk=pk)
        name = website.name
        website.delete()

        log_action(
            request=request,
            action='delete',
            object_type='Website',
            object_id=pk,
            description=f"Admin deleted listing '{name}'",
        )
        return Response({'message': 'Listing deleted.'})


# ==========================================================================
# PUBLIC SELLER PROFILE
# ==========================================================================

class SellerProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, username):
        User = get_user_model()
        try:
            seller = User.objects.get(username=username, is_seller=True)
        except User.DoesNotExist:
            return Response({'error': 'Seller not found.'}, status=404)

        listings = Website.objects.filter(
            owner=seller,
            is_available=True,
            status='available',
        ).order_by('-is_featured', '-created_at')

        reviews = Review.objects.filter(
            seller=seller
        ).select_related(
            'buyer', 'order_item__website'
        )[:20]

        ratings = seller.average_rating()

        return Response({
            'username': seller.username,
            'bio': seller.bio,
            'location': seller.location,
            'website': seller.website,
            'date_joined': seller.date_joined,
            'is_staff': seller.is_staff,
            'average_rating': ratings['average'],
            'review_count': ratings['count'],
            'listing_count': listings.count(),
            'listings': WebsiteSerializer(listings, many=True).data,
            'reviews': ReviewSerializer(reviews, many=True).data,
        })


# ==========================================================================
# REVIEWS — CREATE
# ==========================================================================

class ReviewCreateView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ReviewCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save()

        # Notify seller
        Notification.objects.create(
            recipient=review.seller,
            message=(
                f"⭐ New {review.rating}-star review from "
                f"{request.user.username} on '{review.order_item.website.name}'"
            ),
            link=f"/seller/{review.seller.username}",
        )

        log_action(
            request=request,
            action='create',
            obj=review,
            object_type='Review',
            description=f"Review left for {review.seller.username} ({review.rating}★)",
            metadata={
                'rating': review.rating,
                'order_item': review.order_item_id,
            },
        )

        return Response(
            ReviewSerializer(review).data,
            status=status.HTTP_201_CREATED,
        )


# ==========================================================================
# REVIEWS — SELLER REPLY
# ==========================================================================

class ReviewReplyView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            review = Review.objects.get(pk=pk)
        except Review.DoesNotExist:
            return Response({'error': 'Review not found.'}, status=404)

        if review.seller != request.user:
            return Response({'error': 'Only the seller can reply.'}, status=403)

        if review.seller_reply:
            return Response(
                {'error': 'You have already replied to this review.'},
                status=400,
            )

        reply = request.data.get('reply', '').strip()
        if not reply:
            return Response(
                {'error': 'Reply cannot be empty.'},
                status=400,
            )

        review.seller_reply = reply[:1000]
        review.seller_replied_at = timezone.now()
        review.save()

        return Response(ReviewSerializer(review).data)


# ==========================================================================
# REVIEWS — LIST FOR SELLER
# ==========================================================================

class SellerReviewsView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ReviewSerializer

    def get_queryset(self):
        username = self.kwargs.get('username')
        return Review.objects.filter(
            seller__username=username
        ).select_related('buyer', 'order_item__website')


# ==========================================================================
# REVIEW ELIGIBILITY (for the order page)
# ==========================================================================

class OrderItemReviewEligibilityView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_item_id):
        try:
            item = OrderItem.objects.get(
                id=order_item_id,
                order__buyer=request.user,
            )
        except OrderItem.DoesNotExist:
            return Response(
                {'error': 'Order item not found.'},
                status=404,
            )

        eligible = Review.can_review(item)
        existing = Review.objects.filter(order_item=item).first()

        return Response({
            'eligible': eligible,
            'has_review': bool(existing),
            'existing_review': ReviewSerializer(existing).data if existing else None,
        })
