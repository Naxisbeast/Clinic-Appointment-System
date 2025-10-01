# Migration Instructions

## Quick Fix Summary

This document provides step-by-step instructions to fix the two main issues:
1. **Admin 404 Error** when accessing `/admin/users/`
2. **IntegrityError** for missing `end_time` field when booking appointments

## What Was Fixed

### 1. Models (`models.py`)
- ✅ Added `end_time` field to `Appointments` model
- ✅ Field type: `DateTimeField()` (NOT NULL)

### 2. Admin Interface (`admin.py`)
- ✅ Fixed field name errors:
  - `DoctorProfileAdmin`: `user_profile` → `user`, `specialization` → `specialty`
  - `AppointmentsAdmin`: `date` → `start_time`, added `end_time`
- ✅ Added search, filtering, and sorting capabilities
- ✅ Added comments about accessing users at `/admin/auth/user/`

### 3. Views (`views.py`)
- ✅ Added `book_appointment` view with proper `end_time` handling
- ✅ Added conflict checking to prevent double-booking
- ✅ Added validation for `end_time` > `start_time`
- ✅ Added `list_appointments` view
- ✅ Added `list_doctors` view

### 4. Serializers (`serializers.py`)
- ✅ Added `AppointmentSerializer` with validation
- ✅ Added `DoctorProfileSerializer`

### 5. Migrations (`migrations/0001_initial.py`)
- ✅ Created initial migration including `end_time` field

## Steps to Apply the Fix

### Step 1: Pull the Latest Code
```bash
git pull origin <branch-name>
```

### Step 2: Backup Your Database (IMPORTANT!)
```bash
# For SQLite (default Django database)
cp db.sqlite3 db.sqlite3.backup

# Or for other databases, use appropriate backup method
```

### Step 3: Run Migrations

If this is a **new installation** or you don't have existing data:
```bash
python manage.py migrate
```

If you have **existing appointment data** in the database:

#### Option A: Add end_time with a default value (Recommended)
This approach will set a default end_time for existing appointments.

1. First, create a custom migration:
```bash
python manage.py makemigrations appointments --empty --name add_end_time_with_default
```

2. Edit the generated migration file to look like this:
```python
from django.db import migrations, models
from datetime import timedelta

def set_default_end_times(apps, schema_editor):
    """Set end_time to start_time + 1 hour for existing appointments"""
    Appointments = apps.get_model('appointments', 'Appointments')
    for appointment in Appointments.objects.all():
        if not appointment.end_time:
            appointment.end_time = appointment.start_time + timedelta(hours=1)
            appointment.save()

class Migration(migrations.Migration):
    dependencies = [
        ('appointments', '0001_initial'),  # adjust to your last migration
    ]

    operations = [
        migrations.AddField(
            model_name='appointments',
            name='end_time',
            field=models.DateTimeField(null=True),  # temporarily allow null
        ),
        migrations.RunPython(set_default_end_times),
        migrations.AlterField(
            model_name='appointments',
            name='end_time',
            field=models.DateTimeField(),  # make it NOT NULL
        ),
    ]
```

3. Run the migration:
```bash
python manage.py migrate
```

#### Option B: Delete all appointments and start fresh (if data is test data)
```bash
python manage.py shell
>>> from appointments.models import Appointments
>>> Appointments.objects.all().delete()
>>> exit()
python manage.py migrate
```

### Step 4: Verify the Changes

1. Start the Django development server:
```bash
python manage.py runserver
```

2. Test the admin interface:
   - Visit `http://127.0.0.1:8000/admin/`
   - Check Users: `http://127.0.0.1:8000/admin/auth/user/` ✅
   - Check Appointments: `http://127.0.0.1:8000/admin/appointments/appointments/` ✅
   - Verify all fields display correctly

3. Test booking an appointment:
```bash
# Using curl or Postman
curl -X POST http://127.0.0.1:8000/book-appointment/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_id": 1,
    "start_time": "2024-01-15T10:00:00",
    "end_time": "2024-01-15T11:00:00",
    "notes": "Test appointment"
  }'
```

## Troubleshooting

### Error: "no such column: appointments_appointments.end_time"
**Cause:** Migration hasn't been applied yet.
**Solution:** Run `python manage.py migrate`

### Error: "NOT NULL constraint failed"
**Cause:** Trying to create appointments without end_time.
**Solution:** Ensure all forms and API calls include the `end_time` field.

### Admin still shows wrong fields
**Cause:** Python bytecode cache.
**Solution:**
```bash
find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null
python manage.py runserver
```

### Can't access /admin/users/
**Cause:** This URL doesn't exist.
**Solution:** Use `/admin/auth/user/` instead. This is Django's default User admin.

## Updated API Endpoints

After applying these changes, you'll have these endpoints:

### Booking Appointments
```
POST /book-appointment/
Body:
{
  "doctor_id": 1,
  "start_time": "2024-01-15T10:00:00",
  "end_time": "2024-01-15T11:00:00",
  "notes": "Optional notes"
}
```

### Listing Appointments
```
GET /appointments/
Returns user's appointments (doctor or patient based on role)
```

### Listing Doctors
```
GET /doctors/
Returns all available doctors
```

## Need Help?

If you encounter any issues:

1. Check the console output for specific error messages
2. Verify your Django version: `python manage.py version`
3. Ensure all dependencies are installed: `pip install -r requirements.txt`
4. Check that you're in the correct virtual environment
5. Clear your browser cache if admin interface looks broken

## Database Schema Change Summary

```sql
-- Added to appointments_appointments table
ALTER TABLE appointments_appointments 
ADD COLUMN end_time DATETIME NOT NULL;
```

## Testing Checklist

- [ ] Database migration completed successfully
- [ ] Admin interface loads without errors
- [ ] Can view users at `/admin/auth/user/`
- [ ] Can view appointments at `/admin/appointments/appointments/`
- [ ] All appointment fields display correctly in admin
- [ ] Can book new appointments with both start_time and end_time
- [ ] Conflict checking works (can't double-book same doctor/time)
- [ ] Can list appointments via `/appointments/` endpoint
- [ ] Can list doctors via `/doctors/` endpoint

## Rollback Instructions (if needed)

If you need to rollback these changes:

1. Restore your database backup:
```bash
cp db.sqlite3.backup db.sqlite3
```

2. Checkout previous version:
```bash
git checkout <previous-commit-hash>
```

3. Restart server:
```bash
python manage.py runserver
```
