from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import UserProfile, DoctorProfile, Appointments
from .serializers import RegisterSerializer
from rest_framework import permissions
from django.utils.dateparse import parse_datetime
from datetime import timedelta


# User registration & info

@api_view(['POST'])
@permission_classes([AllowAny])  # open to the public
def register(request):
    #Register a new user with a role (patient or doctor)
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    profile = user.userprofile  
    return Response({
        "id": user.id,
        "username": user.username,
        "role": profile.role
    }, status=201)

@api_view(['GET'])
@permission_classes([IsAuthenticated])  
def me(request):
    #Return info about the currently authenticated user
    user = request.user
    profile = user.userprofile
    return Response({
        "id": user.id,
        "username": user.username,
        "role": profile.role
    })

# Role-based permissions

class IsDoctor(permissions.BasePermission):
    #Allows access only to users with the doctor role
    def has_permission(self, request, view):
        return (
            request.user and request.user.is_authenticated
            and getattr(request.user.userprofile, "role", None) == "doctor"
        )

class IsPatient(permissions.BasePermission):
    #Allows access only to users with the patient role
    def has_permission(self, request, view):
        return (
            request.user and request.user.is_authenticated
            and getattr(request.user.userprofile, "role", None) == "patient"
        )


# Appointment booking

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def book_appointment(request):
    """Book an appointment with a doctor"""
    try:
        doctor_id = request.data.get('doctor_id')
        start_time = request.data.get('start_time')
        end_time = request.data.get('end_time')
        notes = request.data.get('notes', '')
        
        if not doctor_id or not start_time or not end_time:
            return Response({
                "error": "doctor_id, start_time, and end_time are required"
            }, status=400)
        
        # Parse datetime if they are strings
        if isinstance(start_time, str):
            start_time = parse_datetime(start_time)
        if isinstance(end_time, str):
            end_time = parse_datetime(end_time)
            
        if not start_time or not end_time:
            return Response({
                "error": "Invalid datetime format. Use ISO format (e.g., 2024-01-15T10:00:00)"
            }, status=400)
        
        # Validate end_time is after start_time
        if end_time <= start_time:
            return Response({
                "error": "end_time must be after start_time"
            }, status=400)
        
        # Get the doctor
        try:
            doctor = DoctorProfile.objects.get(id=doctor_id)
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor not found"}, status=404)
        
        # Check for conflicting appointments
        conflicting = Appointments.objects.filter(
            doctor=doctor,
            start_time__lt=end_time,
            end_time__gt=start_time,
            status='booked'
        ).exists()
        
        if conflicting:
            return Response({
                "error": "This time slot is not available. Please choose a different time."
            }, status=400)
        
        # Create the appointment
        appointment = Appointments.objects.create(
            patient=request.user,
            doctor=doctor,
            start_time=start_time,
            end_time=end_time,
            notes=notes
        )
        
        return Response({
            "message": "Appointment booked successfully",
            "appointment_id": appointment.id,
            "start_time": appointment.start_time,
            "end_time": appointment.end_time,
            "doctor": str(doctor),
            "status": appointment.status
        }, status=201)
        
    except Exception as e:
        return Response({"error": str(e)}, status=400)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_appointments(request):
    """List appointments for the current user"""
    user = request.user
    
    # Check if user is a doctor
    try:
        doctor = DoctorProfile.objects.get(user=user)
        appointments = Appointments.objects.filter(doctor=doctor).order_by('-start_time')
        user_type = 'doctor'
    except DoctorProfile.DoesNotExist:
        # User is a patient
        appointments = Appointments.objects.filter(patient=user).order_by('-start_time')
        user_type = 'patient'
    
    appointments_data = []
    for apt in appointments:
        appointments_data.append({
            'id': apt.id,
            'patient': apt.patient.username,
            'doctor': str(apt.doctor),
            'start_time': apt.start_time,
            'end_time': apt.end_time,
            'status': apt.status,
            'notes': apt.notes
        })
    
    return Response({
        'user_type': user_type,
        'appointments': appointments_data,
        'total_count': len(appointments_data)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_doctors(request):
    """List all available doctors"""
    doctors = DoctorProfile.objects.all().select_related('user')
    
    doctors_data = []
    for doctor in doctors:
        doctors_data.append({
            'id': doctor.id,
            'name': doctor.user.get_full_name() or doctor.user.username,
            'specialty': doctor.specialty,
            'experience_years': doctor.experience_years,
            'fee': str(doctor.fee)
        })
    
    return Response({
        'doctors': doctors_data,
        'total_count': len(doctors_data)
    })



# Testing role-restricted views

@api_view(['GET'])
@permission_classes([IsDoctor])
def doctor_only_sample(request):
    #Sample endpoint accessible only by doctors
    return Response({"ok": True, "msg": "Hello Doctor!"})

@api_view(['GET'])
@permission_classes([IsPatient])
def patient_only_sample(request):
    #Sample endpoint accessible only by patients
    return Response({"ok": True, "msg": "Hello Patient!"})
