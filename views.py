from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import UserProfile
from .serializers import RegisterSerializer
from rest_framework import permissions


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
