from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, DoctorProfile, Appointments

class RegisterSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=[('patient', 'Patient'), ('doctor', 'Doctor')])
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ["username", "password", "email", "role"]
        extra_kwargs = {
            "password": {"write_only": True}
        }

    def validate_username(self, value):
        value = value.strip()  
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already taken.")
        return value

    def validate_email(self, value):
        value = value.strip()  
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already in use.")
        return value

    def create(self, validated_data):
        role = validated_data.pop('role')
        password = validated_data.pop('password')

        # Creating user with hashed password
        user = User.objects.create_user(**validated_data, password=password)

        # Attaching profile role
        try:
            UserProfile.objects.create(user=user, role=role)
        except Exception as e:
            # Deleting the user if profile creation fails
            user.delete()
            raise serializers.ValidationError(f"Error creating user profile: {str(e)}")

        return user


class DoctorProfileSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = DoctorProfile
        fields = ['id', 'user_name', 'username', 'specialty', 'experience_years', 'fee']


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.username', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.get_full_name', read_only=True)
    
    class Meta:
        model = Appointments
        fields = ['id', 'patient', 'patient_name', 'doctor', 'doctor_name', 
                  'start_time', 'end_time', 'status', 'notes']
        read_only_fields = ['patient', 'status']
    
    def validate(self, data):
        """Ensure end_time is after start_time"""
        if data.get('end_time') and data.get('start_time'):
            if data['end_time'] <= data['start_time']:
                raise serializers.ValidationError("end_time must be after start_time")
        return data

