from django.urls import path
from .views import (
    join_queue,
    call_next,
    queue_status,
    full_queue,
    cancel_token,
    skip_token,
    delete_token,
    force_complete,
    list_doctors,
    active_token,
)

urlpatterns = [
    path('join/', join_queue),
    path('call-next/', call_next),
    path('status/', queue_status),
    path('full-queue/', full_queue),
    path('cancel/', cancel_token),
    path('skip/', skip_token),
    path('doctors/', list_doctors),
    path('delete-token/<int:token_id>/', delete_token),
    path('force-complete/', force_complete),
    path('active-token/',  active_token,   name='active-token'),
]
