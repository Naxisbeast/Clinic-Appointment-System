from django.contrib import admin 
from .models import UserProfile, DoctorProfile, Appointments

 # So that i can access models in the Django admin site

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role')


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ('user_profile', 'specialization')


@admin.register(Appointments)
class AppointmentsAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'patient', 'date', 'status')


