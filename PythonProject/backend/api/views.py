from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db import models
from .models import Doctor, Appointment


# ====================THIS IS FOR  WEEK 10-11: APPOINTMENT & AUTH GUYS ====================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def book_appointment(request):
    """Week 11: Book appointment"""
    try:
        doctor_id = request.data.get('doctor_id')
        date = request.data.get('date')
        time = request.data.get('time')

        doctor = Doctor.objects.get(id=doctor_id)

        appointment = Appointment(
            patient=request.user,
            doctor=doctor,
            appointment_date=date,
            appointment_time=time
        )

        if appointment.is_slot_available():
            appointment.save()
            return Response({
                "message": "Appointment booked successfully!",
                "appointment_id": appointment.id
            }, status=201)
        else:
            return Response({"error": "Time slot not available"}, status=400)

    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=400)


# ==================== THIS IS FOR WEEK 12: DASHBOARDS GUYS ====================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def doctor_dashboard(request):
    """Week 12: Doctor dashboard"""
    try:
        doctor = Doctor.objects.get(user=request.user)
        total_appointments = Appointment.objects.filter(doctor=doctor).count()
        upcoming_appointments = Appointment.objects.filter(doctor=doctor, status='scheduled').count()

        return Response({
            'doctor_name': f"Dr. {doctor.user.first_name}",
            'total_appointments': total_appointments,
            'upcoming_appointments': upcoming_appointments
        })
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor profile not found"})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def patient_dashboard(request):
    """Week 12: Patient dashboard"""
    try:
        total_appointments = Appointment.objects.filter(patient=request.user).count()
        upcoming_appointments = Appointment.objects.filter(patient=request.user, status='scheduled').count()

        return Response({
            'patient_name': request.user.first_name,
            'total_appointments': total_appointments,
            'upcoming_appointments': upcoming_appointments
        })
    except Exception as e:
        return Response({"error": str(e)})


# ==================== THIS IS FOR WEEK 13: ADMIN FEATURES GUYS====================

@api_view(['POST'])
@permission_classes([IsAdminUser])
def add_doctor(request):
    """Week 13: Admin add new doctor"""
    try:
        data = request.data

        # Create user
        user = User.objects.create_user(
            username=data['username'],
            password=data['password'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            email=data.get('email', '')
        )

        # Create doctor
        doctor = Doctor.objects.create(
            user=user,
            specialization=data['specialization'],
            experience=data.get('experience', 0),
            fee=data.get('fee', 0)
        )

        return Response({
            "message": "Doctor added successfully!",
            "doctor_id": doctor.id,
            "name": f"Dr. {user.first_name} {user.last_name}",
            "specialization": doctor.specialization
        }, status=201)

    except Exception as e:
        return Response({"error": str(e)}, status=400)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_doctors_list(request):
    """Week 13: Admin view all doctors"""
    doctors = Doctor.objects.all()
    doctors_data = []

    for doctor in doctors:
        doctors_data.append({
            'id': doctor.id,
            'name': f"Dr. {doctor.user.first_name} {doctor.user.last_name}",
            'specialization': doctor.specialization,
            'fee': float(doctor.fee),
            'experience': doctor.experience,
            'email': doctor.user.email
        })

    return Response({'doctors': doctors_data})


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_doctor(request, doctor_id):
    """Week 13: Admin delete doctor"""
    try:
        doctor = Doctor.objects.get(id=doctor_id)
        doctor_name = f"Dr. {doctor.user.first_name} {doctor.user.last_name}"
        doctor.delete()
        return Response({"message": f"Doctor {doctor_name} deleted successfully"})
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor not found"}, status=404)


# ==================== THIS WEEK 14: PERFORMANCE & SEARCH GUYS ====================

@api_view(['GET'])
@permission_classes([IsAdminUser])
def optimized_admin_doctors_list(request):
    """Week 14: Optimized doctor list with select_related"""
    doctors = Doctor.objects.select_related('user').all()
    doctors_data = []

    for doctor in doctors:
        doctors_data.append({
            'id': doctor.id,
            'name': f"Dr. {doctor.user.first_name} {doctor.user.last_name}",
            'specialization': doctor.specialization,
            'fee': float(doctor.fee),
            'experience': doctor.experience,
            'email': doctor.user.email,
            'performance_note': 'Optimized with select_related'
        })

    return Response({'doctors': doctors_data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def optimized_doctor_dashboard(request):
    """Week 14: Optimized dashboard"""
    try:
        doctor = Doctor.objects.select_related('user').get(user=request.user)

        appointments = Appointment.objects.select_related('patient').filter(doctor=doctor)
        total_appointments = appointments.count()
        upcoming_appointments = appointments.filter(status='scheduled').count()

        return Response({
            'doctor_name': f"Dr. {doctor.user.first_name}",
            'total_appointments': total_appointments,
            'upcoming_appointments': upcoming_appointments,
            'performance_note': 'Optimized with select_related'
        })
    except Doctor.DoesNotExist:
        return Response({"error": "Doctor profile not found"})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_doctors(request):
    """Week 14: Search doctors by specialization or name"""
    specialization = request.GET.get('specialization', '')
    name = request.GET.get('name', '')

    doctors = Doctor.objects.select_related('user').all()

    if specialization:
        doctors = doctors.filter(specialization__icontains=specialization)

    if name:
        doctors = doctors.filter(
            models.Q(user__first_name__icontains=name) |
            models.Q(user__last_name__icontains=name)
        )

    doctors_data = []
    for doctor in doctors:
        doctors_data.append({
            'id': doctor.id,
            'name': f"Dr. {doctor.user.first_name} {doctor.user.last_name}",
            'specialization': doctor.specialization,
            'fee': float(doctor.fee),
            'experience': doctor.experience
        })

    return Response({
        'doctors': doctors_data,
        'search_criteria': {
            'specialization': specialization,
            'name': name
        }
    })
