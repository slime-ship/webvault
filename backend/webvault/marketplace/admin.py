from django.contrib import admin
from .models import Review
from .models import Website


@admin.register(Website)
class WebsiteAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'category',
        'buy_price',
        'installment_price',
        'rental_price',
        'status',
        'is_featured',
        'is_available',
        'created_at',
    )

    list_filter = (
        'category',
        'status',
        'is_featured',
        'is_available',
    )

    search_fields = (
        'name',
        'description',
        'short_description',
        'slug',
        'owner__username',
    )

    prepopulated_fields = {
        'slug': ('name',),
    }

    readonly_fields = (
        'created_at',
        'updated_at',
    )


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'buyer', 'seller', 'rating', 'created_at',
        'has_reply',
    )
    list_filter = ('rating', 'created_at')
    search_fields = ('buyer__username', 'seller__username', 'comment')
    readonly_fields = ('created_at', 'updated_at')

    def has_reply(self, obj):
        return bool(obj.seller_reply)
    has_reply.boolean = True