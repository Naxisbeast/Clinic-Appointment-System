from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('auth/register/', views.register),
    path('auth/me/', views.me),

    # Role-based test endpoints
    path('doctor/only/', views.doctor_only_sample),
    path('patient/only/', views.patient_only_sample),
]