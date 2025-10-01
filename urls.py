from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('auth/register/', views.register, name='register'),
    path('auth/me/', views.me, name='me'),
    
    # Appointments
    path('book-appointment/', views.book_appointment, name='book_appointment'),
    path('appointments/', views.list_appointments, name='list_appointments'),
    
    # Doctors
    path('doctors/', views.list_doctors, name='list_doctors'),

    # Role-based test endpoints
    path('doctor/only/', views.doctor_only_sample, name='doctor_only'),
    path('patient/only/', views.patient_only_sample, name='patient_only'),
]