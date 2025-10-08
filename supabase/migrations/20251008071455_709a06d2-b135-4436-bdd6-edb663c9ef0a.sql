-- Drop the problematic policies that cause infinite recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all appointments" ON public.appointments;
DROP POLICY IF EXISTS "Admins can update all appointments" ON public.appointments;
DROP POLICY IF EXISTS "Admins can view all medical records" ON public.medical_records;
DROP POLICY IF EXISTS "Admins can view all patients" ON public.patients;
DROP POLICY IF EXISTS "Admins can view all doctors" ON public.doctors;

-- Create a security definer function to check user role without recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  )
$$;

-- Now recreate policies using the function
CREATE POLICY "Users and admins can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (auth.uid() = id) OR public.is_admin()
);

CREATE POLICY "Users and admins can view appointments"
ON public.appointments
FOR SELECT
TO authenticated
USING (
  (auth.uid() = patient_id) OR 
  (auth.uid() = doctor_id) OR
  public.is_admin()
);

CREATE POLICY "Users and admins can update appointments"
ON public.appointments
FOR UPDATE
TO authenticated
USING (
  (auth.uid() = patient_id) OR 
  (auth.uid() = doctor_id) OR
  public.is_admin()
);

CREATE POLICY "Users and admins can view medical records"
ON public.medical_records
FOR SELECT
TO authenticated
USING (
  (auth.uid() = patient_id) OR 
  (auth.uid() = doctor_id) OR
  public.is_admin()
);

CREATE POLICY "Doctors, related patients, and admins can view patients"
ON public.patients
FOR SELECT
TO authenticated
USING (
  (auth.uid() = id) OR
  EXISTS (SELECT 1 FROM appointments a WHERE a.doctor_id = auth.uid() AND a.patient_id = patients.id) OR
  public.is_admin()
);

CREATE POLICY "Everyone and admins can view doctors"
ON public.doctors
FOR SELECT
TO authenticated
USING (true);