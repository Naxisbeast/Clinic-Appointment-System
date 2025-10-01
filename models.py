from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class UserProfile(models.Model):

    ROLE_CHOICES = [ # Users will be classified as either a patient or a user

        ('patient','Patient'),
        ('doctor','Doctor'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)

    def __str__(self):
        return f"{self.user.username} ({self.role})"


class DoctorProfile(models.Model):

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    specialty = models.CharField(max_length=100)

    experience_years = models.IntegerField(default=0)
    fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)

    def __str__(self):
        return f"Dr. {self.user.get_full_name() or self.user.username} - {self.specialty}"
    

class Appointments(models.Model):

    STATUS_CHOICES = [

        ('booked','Booked'),
        ('completed','Completed'),
        ('cancelled','Cancelled'),
    ]
    #patients can have multiple appointments
    patient = models.ForeignKey(User, on_delete=models.CASCADE, related_name="appointments")
    
    #doctors can have multiple appointments
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.PROTECT, related_name="appointments")

    start_time = models.DateTimeField()
    end_time = models.DateTimeField()

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="booked")

    notes = models.TextField(blank=True)

    class Meta:
        unique_together = ('doctor','start_time')
        ordering = ['start_time']

    def __str__(self):
        return f"{self.start_time:%Y-%m-%d %H:%M} - {self.patient.username} with {self.doctor}"





