from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from django.utils import timezone
from .models import Doctor, Token


# 🔹 List Doctors
@api_view(['GET'])
def list_doctors(request):
    department = request.query_params.get('department')
    if department:
        doctors = Doctor.objects.filter(department__iexact=department)
    else:
        doctors = Doctor.objects.all()
    return Response([
        {"id": d.id, "name": d.name, "department": d.department}
        for d in doctors
    ])


# 🔹 Patient joins queue
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def join_queue(request):
    doctor_id = request.data.get('doctor_id')
    if not doctor_id:
        return Response({"error": "doctor_id is required"}, status=400)

    try:
        doctor = Doctor.objects.get(id=doctor_id)
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found"}, status=404)

    today = timezone.now().date()

    # Block if already has an active token today
    active_token = Token.objects.filter(
        doctor=doctor,
        patient=request.user,
        status__in=['WAITING', 'SERVING'],
        date=today
    ).first()

    if active_token:
        return Response({
            "error": "You already have an active appointment with this doctor",
            "token_number": active_token.token_number,
            "status": active_token.status
        }, status=400)

    # ─────────────────────────────────────────────────────────────────────────
    # FIX: Count only ACTIVE tokens (WAITING + SERVING) to assign next number.
    # Cancelled/Skipped/Completed tokens are removed from the live sequence.
    # So if tokens 1,2,3 exist and token 2 is CANCELLED:
    #   active tokens = [1, 3] → count = 2, but we need the next slot = 3+1? NO.
    #   We want: max of active token numbers + 1, NOT total count + 1.
    #   But also: if token 4 was cancelled, next person should get 4, not 5.
    #
    # CORRECT APPROACH:
    #   Take the MAX token_number among ALL today's tokens (any status),
    #   then add 1. This preserves order and avoids gaps causing confusion.
    #   The "count" displayed to user reflects only WAITING tokens.
    #   Token NUMBER is just a sequential ID — gaps are fine and expected.
    # ─────────────────────────────────────────────────────────────────────────
    last_token = Token.objects.filter(
        doctor=doctor,
        date=today
    ).order_by('-token_number').first()

    new_token_number = last_token.token_number + 1 if last_token else 1

    Token.objects.create(
        doctor=doctor,
        patient=request.user,
        token_number=new_token_number,
        date=today,
        status='WAITING'
    )

    # Also return how many people are ahead so frontend can show immediately
    people_ahead = Token.objects.filter(
        doctor=doctor,
        status='WAITING',
        date=today,
        token_number__lt=new_token_number
    ).count()

    return Response({
        "message": "Joined queue successfully",
        "token_number": new_token_number,
        "people_ahead": people_ahead,
    })


# 🔹 Queue Status
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def queue_status(request):
    doctor_id = request.query_params.get('doctor_id')
    if not doctor_id:
        return Response({"error": "doctor_id required"}, status=400)

    today = timezone.now().date()

    try:
        doctor = Doctor.objects.get(id=doctor_id)
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found"}, status=404)

    # Patient's active token
    patient_token = Token.objects.filter(
        doctor=doctor,
        patient=request.user,
        status__in=['WAITING', 'SERVING'],
        date=today
    ).first()

    if not patient_token:
        return Response({"message": "You are not in queue"})

    # Currently serving
    current_token = Token.objects.filter(
        doctor=doctor,
        status='SERVING',
        date=today
    ).first()

    if current_token:
        current_number = current_token.token_number
    else:
        first_waiting = Token.objects.filter(
            doctor=doctor,
            status='WAITING',
            date=today
        ).order_by('token_number').first()
        current_number = first_waiting.token_number if first_waiting else 0

    # People ahead = WAITING tokens with lower number than mine
    # (CANCELLED tokens are excluded since their status is not WAITING)
    people_ahead = Token.objects.filter(
        doctor=doctor,
        status='WAITING',
        date=today,
        token_number__lt=patient_token.token_number
    ).count()

    # ─────────────────────────────────────────────────────────────────────────
    # total_in_queue = only WAITING tokens (excludes cancelled/completed/serving)
    # This is the correct "how many people are waiting" count.
    # If 4 tokens were created and 1 cancelled → total_in_queue = 3 ✓
    # ─────────────────────────────────────────────────────────────────────────
    total_in_queue = Token.objects.filter(
        doctor=doctor,
        status='WAITING',
        date=today
    ).count()

    # Average consultation time from today's completed tokens
    completed_tokens = Token.objects.filter(
        doctor=doctor,
        date=today,
        status='COMPLETED',
        actual_duration__isnull=False
    )
    if completed_tokens.exists():
        avg_time = sum(t.actual_duration for t in completed_tokens) / completed_tokens.count()
    else:
        avg_time = 5

    # Remaining time of current patient being served
    remaining_time = 0
    if current_token and current_token.start_time:
        time_spent = (timezone.now() - current_token.start_time).total_seconds() / 60
        remaining_time = max(avg_time - time_spent, 0)

    # estimated_wait includes remaining time of current patient + queue ahead
    estimated_wait = remaining_time + (people_ahead * avg_time)

    return Response({
        "currently_serving": current_number,
        "your_token":        patient_token.token_number,
        "people_ahead":      people_ahead,
        "estimated_wait_minutes":     round(estimated_wait, 1),
        "average_consultation_time":  round(avg_time, 1),
        "total_in_queue":    total_in_queue,
    })


# 🔹 Cancel token
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_token(request):
    doctor_id = request.data.get('doctor_id')
    if not doctor_id:
        return Response({"error": "doctor_id required"}, status=400)

    today = timezone.now().date()

    token = Token.objects.filter(
        doctor_id=doctor_id,
        patient=request.user,
        status__in=['WAITING', 'SERVING'],
        date=today
    ).first()

    if not token:
        return Response({"error": "No active token found for today"}, status=404)

    # ─────────────────────────────────────────────────────────────────────────
    # FIX: DELETE the token instead of just marking it CANCELLED.
    # This way:
    #   - total_in_queue decrements correctly ✓
    #   - people_ahead for others decrements correctly ✓
    #   - next person to join gets the right sequential number ✓
    #   - no ghost CANCELLED tokens cluttering the DB
    # ─────────────────────────────────────────────────────────────────────────
    token.delete()

    return Response({"message": "Token cancelled successfully"})


# 🔹 Doctor calls next patient
@api_view(['POST'])
@permission_classes([IsAdminUser])
def call_next(request):
    try:
        doctor = Doctor.objects.get(user=request.user)
    except Doctor.DoesNotExist:
        return Response({
            "error": "Doctor profile not found. Link this admin user to a Doctor in Django admin."
        }, status=404)

    today = timezone.now().date()

    current_token = Token.objects.filter(
        doctor=doctor, status='SERVING', date=today
    ).first()

    if current_token:
        current_token.status = 'COMPLETED'
        current_token.end_time = timezone.now()
        if current_token.start_time:
            current_token.actual_duration = (
                current_token.end_time - current_token.start_time
            ).total_seconds() / 60
        current_token.save()

    next_token = Token.objects.filter(
        doctor=doctor, status='WAITING', date=today
    ).order_by('token_number').first()

    if not next_token:
        return Response({"message": "No patients waiting"})

    next_token.status = 'SERVING'
    next_token.start_time = timezone.now()
    next_token.save()

    return Response({
        "message": "Next patient called",
        "token_number": next_token.token_number
    })


# 🔹 Skip current patient
@api_view(['POST'])
@permission_classes([IsAdminUser])
def skip_token(request):
    try:
        doctor = Doctor.objects.get(user=request.user)
    except Doctor.DoesNotExist:
        return Response({
            "error": "Doctor profile not found. Link this admin user to a Doctor in Django admin."
        }, status=404)

    today = timezone.now().date()

    current_token = Token.objects.filter(
        doctor=doctor, status='SERVING', date=today
    ).first()

    if not current_token:
        return Response({"error": "No patient currently serving"}, status=404)

    current_token.status = 'SKIPPED'
    current_token.end_time = timezone.now()
    if current_token.start_time:
        current_token.actual_duration = (
            current_token.end_time - current_token.start_time
        ).total_seconds() / 60
    current_token.save()

    return Response({"message": "Patient skipped"})


# 🔹 Admin views full queue
@api_view(['GET'])
@permission_classes([IsAdminUser])
def full_queue(request):
    try:
        doctor = Doctor.objects.get(user=request.user)
    except Doctor.DoesNotExist:
        return Response({
            "error": "Doctor profile not found. Link this admin user to a Doctor in Django admin."
        }, status=404)

    today = timezone.now().date()
    tokens = Token.objects.filter(doctor=doctor, date=today).order_by('token_number')

    return Response({
        "doctor": doctor.name,
        "total_tokens": tokens.count(),
        "queue": [{
            "id":               t.id,
            "token_number":     t.token_number,
            "patient_username": t.patient.username,
            "patient_id":       t.patient.id,
            "status":           t.status,
            "start_time":       t.start_time,
            "end_time":         t.end_time,
            "actual_duration":  t.actual_duration,
        } for t in tokens]
    })


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_token(request, token_id):
    try:
        token = Token.objects.get(id=token_id)
    except Token.DoesNotExist:
        return Response({"error": "Token not found"}, status=404)
    token.delete()
    return Response({"message": "Token deleted successfully"})


@api_view(['POST'])
@permission_classes([IsAdminUser])
def force_complete(request):
    token_id = request.data.get('token_id')
    if not token_id:
        return Response({"error": "token_id required"}, status=400)
    try:
        token = Token.objects.get(id=token_id)
    except Token.DoesNotExist:
        return Response({"error": "Token not found"}, status=404)
    token.status = 'COMPLETED'
    token.end_time = timezone.now()
    token.save()
    return Response({"message": "Token marked as completed"})


# 🔹 Get patient's active token across any doctor (for profile screen)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def active_token(request):
    today = timezone.now().date()

    token = Token.objects.filter(
        patient=request.user,
        status__in=['WAITING', 'SERVING'],
        date=today
    ).select_related('doctor').first()

    if not token:
        return Response({"message": "No active token"})

    return Response({
        "token_number": token.token_number,
        "status":       token.status,
        "doctor_id":    token.doctor.id,
        "doctor_name":  token.doctor.name,
        "department":   token.doctor.department,
    })