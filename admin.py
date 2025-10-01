from django.contrib import admin 
from django.contrib.auth.models import User
from django.contrib.auth.admin import UserAdmin
from .models import UserProfile, DoctorProfile, Appointments

# So that i can access models in the Django admin site

# Register the built-in User model (for accessing users at /admin/auth/user/)
# It's already registered by default, but we can customize it if needed
# admin.site.unregister(User)
# admin.site.register(User, UserAdmin)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role')
    search_fields = ('user__username', 'user__email', 'role')
    list_filter = ('role',)


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'specialty', 'experience_years', 'fee')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'specialty')
    list_filter = ('specialty',)


@admin.register(Appointments)
class AppointmentsAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'patient', 'start_time', 'end_time', 'status')
    list_filter = ('status', 'start_time')
    search_fields = ('patient__username', 'doctor__user__username')
    date_hierarchy = 'start_time'

