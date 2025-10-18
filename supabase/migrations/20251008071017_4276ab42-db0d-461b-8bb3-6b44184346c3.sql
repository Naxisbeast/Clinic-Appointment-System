-- Add admin access to all tables

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (auth.uid() = id) OR 
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can view all appointments
CREATE POLICY "Admins can view all appointments"
ON public.appointments
FOR SELECT
TO authenticated
USING (
  (auth.uid() = patient_id) OR 
  (auth.uid() = doctor_id) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can update any appointment
CREATE POLICY "Admins can update all appointments"
ON public.appointments
FOR UPDATE
TO authenticated
USING (
  (auth.uid() = patient_id) OR 
  (auth.uid() = doctor_id) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can view all medical records
CREATE POLICY "Admins can view all medical records"
ON public.medical_records
FOR SELECT
TO authenticated
USING (
  (auth.uid() = patient_id) OR 
  (auth.uid() = doctor_id) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can view all patients
CREATE POLICY "Admins can view all patients"
ON public.patients
FOR SELECT
TO authenticated
USING (
  (auth.uid() = id) OR
  EXISTS (SELECT 1 FROM appointments a WHERE a.doctor_id = auth.uid() AND a.patient_id = patients.id) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Admins can view all doctors
CREATE POLICY "Admins can view all doctors"
ON public.doctors
FOR SELECT
TO authenticated
USING (
  true OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);