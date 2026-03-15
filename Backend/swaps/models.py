from django.db import models
from django.utils import timezone
from datetime import timedelta
from queues.models import Token


# FIX #6: Use a function for default instead of evaluating at class definition time
# Original: default=timezone.now() + timedelta(minutes=2)  ← evaluated ONCE at server start
# Fixed:    default=two_minutes_from_now  ← called fresh for every new SwapRequest
def two_minutes_from_now():
    return timezone.now() + timedelta(minutes=2)


class SwapRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING',  'Pending'),
        ('ACCEPTED', 'Accepted'),
        ('REJECTED', 'Rejected'),
        ('EXPIRED',  'Expired'),
    ]

    from_token = models.ForeignKey(
        Token,
        on_delete=models.CASCADE,
        related_name='swap_sent'
    )
    to_token = models.ForeignKey(
        Token,
        on_delete=models.CASCADE,
        related_name='swap_received'
    )
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='PENDING'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(default=two_minutes_from_now)  # ← fixed

    def __str__(self):
        return f"{self.from_token.token_number} → {self.to_token.token_number} ({self.status})"