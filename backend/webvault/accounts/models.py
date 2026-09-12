from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    is_seller = models.BooleanField(default=False)
    is_buyer = models.BooleanField(default=True)

    # ─────────────────────────────────────────────
    # PUBLIC PROFILE FIELDS
    # ─────────────────────────────────────────────
    bio = models.TextField(max_length=500, blank=True)
    location = models.CharField(max_length=100, blank=True)
    website = models.URLField(blank=True)

    def __str__(self):
        return self.username

    def average_rating(self):
        """Compute the seller's average rating from reviews."""
        from marketplace.models import Review
        agg = Review.objects.filter(seller=self).aggregate(
            avg=models.Avg('rating'),
            count=models.Count('id'),
        )
        return {
            'average': round(agg['avg'] or 0, 2),
            'count': agg['count'] or 0,
        }