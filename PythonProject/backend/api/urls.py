from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # THIS IS FOR Week 10: Authentication GUYS
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # THIS IS FOR Week 11: Appointment Booking
    path('appointments/book/', views.book_appointment, name='book_appointment'),

    # THIS IS FOR Week 12: Dashboards
    path('dashboard/doctor/', views.doctor_dashboard, name='doctor_dashboard'),
    path('dashboard/patient/', views.patient_dashboard, name='patient_dashboard'),

    # THIS IS FOR Week 13: Admin Features
    path('admin/doctors/', views.admin_doctors_list, name='admin_doctors_list'),
    path('admin/doctors/add/', views.add_doctor, name='add_doctor'),
    path('admin/doctors/<int:doctor_id>/delete/', views.delete_doctor, name='delete_doctor'),

    # THIS IS FOR Week 14: Performance & Search
    path('admin/doctors/optimized/', views.optimized_admin_doctors_list, name='optimized_admin_doctors_list'),
    path('dashboard/doctor/optimized/', views.optimized_doctor_dashboard, name='optimized_doctor_dashboard'),
    path('doctors/search/', views.search_doctors, name='search_doctors'),
]
