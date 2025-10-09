-- Drop the overly permissive public policy
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;

-- Create a security definer function to check if two users share an appointment
-- This prevents recursive RLS issues
CREATE OR REPLACE FUNCTION public.shares_appointment_with(profile_user_id uuid, current_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.appointments
    WHERE (
      (patient_id = profile_user_id AND doctor_id = current_user_id)
      OR (doctor_id = profile_user_id AND patient_id = current_user_id)
    )
  )
$$;

-- Create restricted policies for profiles table
-- 1. Users can always view their own profile
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- 2. Users can view profiles of people they have appointments with
CREATE POLICY "Users can view profiles of appointment participants"
ON public.profiles
FOR SELECT
USING (
  auth.uid() IS NOT NULL 
  AND public.shares_appointment_with(id, auth.uid())
);

-- 3. Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (public.is_admin());