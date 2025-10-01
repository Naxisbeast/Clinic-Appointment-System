# Clinic-Appointment-System

A Django-based clinic appointment management system with role-based access control for patients, doctors, and administrators.

## Recent Fixes

### Issue #1: Admin Page 404 for `/admin/users/`
**Problem:** Getting 404 error when trying to access `/admin/users/`

**Solution:** 
- Users are accessible through Django's built-in admin at `/admin/auth/user/`
- The admin interface has been properly configured with improved search and filtering capabilities
- All model admin classes now reference correct field names

### Issue #2: IntegrityError - Missing `end_time` Field
**Problem:** Getting `IntegrityError: NOT NULL constraint failed: appointments_appointments.end_time` when booking appointments

**Solution:**
- Added `end_time` field to the `Appointments` model
- Updated the `book_appointment` view to accept and process `end_time`
- Created migration file to update the database schema

### Issue #3: Admin Field Reference Errors
**Problem:** Admin interface showing incorrect fields

**Solution:**
- Fixed `DoctorProfileAdmin`: `user_profile` → `user`, `specialization` → `specialty`
- Fixed `AppointmentsAdmin`: `date` → `start_time`, added `end_time` to display
- Added search, filtering, and date hierarchy features to admin interfaces

## Models

### UserProfile
- Links to Django's User model
- Role field: `patient` or `doctor`

### DoctorProfile
- One-to-one with User
- Fields: `specialty`, `experience_years`, `fee`

### Appointments
- Patient (ForeignKey to User)
- Doctor (ForeignKey to DoctorProfile)
- `start_time` and `end_time` (DateTimeField)
- Status: `booked`, `completed`, or `cancelled`
- Optional `notes` field

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register a new user
- `GET /api/auth/me/` - Get current user info
- `POST /api/auth/token/` - Get JWT tokens (if using JWT)

### Appointments
- `POST /book-appointment/` - Book an appointment (requires authentication)
  ```json
  {
    "doctor_id": 1,
    "start_time": "2024-01-15T10:00:00",
    "end_time": "2024-01-15T11:00:00",
    "notes": "Optional notes"
  }
  ```

### Role-based Endpoints
- `GET /doctor/only/` - Doctor-only endpoint
- `GET /patient/only/` - Patient-only endpoint

## Setup Instructions

### 1. Apply Migrations
After pulling the latest changes, apply the database migrations:

```bash
python manage.py makemigrations appointments
python manage.py migrate
```

### 2. Create Superuser (if needed)
```bash
python manage.py createsuperuser
```

### 3. Access Admin Interface
Navigate to `http://127.0.0.1:8000/admin/` and login with your superuser credentials.

**Available admin sections:**
- `/admin/auth/user/` - Manage users
- `/admin/appointments/userprofile/` - Manage user profiles
- `/admin/appointments/doctorprofile/` - Manage doctors
- `/admin/appointments/appointments/` - Manage appointments

## Usage Notes

### Booking Appointments
When booking an appointment through the API or forms, you MUST provide:
- `doctor_id` - The ID of the doctor
- `start_time` - Start datetime in ISO format (e.g., `2024-01-15T10:00:00`)
- `end_time` - End datetime in ISO format (e.g., `2024-01-15T11:00:00`)

### Managing Users in Admin
- Regular users are at `/admin/auth/user/`
- User profiles (with role info) are at `/admin/appointments/userprofile/`
- Doctor-specific info is at `/admin/appointments/doctorprofile/`

## Troubleshooting

### "NOT NULL constraint failed: appointments_appointments.end_time"
This error occurred because the `end_time` field was missing. It has been added in the latest update. Make sure to:
1. Pull the latest code
2. Run `python manage.py migrate`
3. Ensure your booking forms/API calls include the `end_time` field

### "Page not found (404)" for `/admin/users/`
Django's built-in User model is accessible at `/admin/auth/user/`, not `/admin/users/`. Update any bookmarks or links accordingly.

### Field errors in admin
All admin field references have been corrected. If you see field errors:
1. Ensure you've pulled the latest `admin.py`
2. Clear any cached bytecode: `find . -type d -name __pycache__ -exec rm -rf {} +`
3. Restart the Django server

## Development

### Project Structure
```
Clinic-Appointment-System/
├── models.py           # Database models
├── views.py            # API views
├── admin.py            # Admin interface configuration
├── urls.py             # URL routing
├── serializers.py      # DRF serializers
├── migrations/         # Database migrations
│   ├── __init__.py
│   └── 0001_initial.py
└── README.md          # This file
```

### Running the Development Server
```bash
python manage.py runserver
```

The server will be available at `http://127.0.0.1:8000/`

## Contributing

When making changes:
1. Update models in `models.py`
2. Create migrations: `python manage.py makemigrations`
3. Apply migrations: `python manage.py migrate`
4. Update views/URLs as needed
5. Test all endpoints before committing
