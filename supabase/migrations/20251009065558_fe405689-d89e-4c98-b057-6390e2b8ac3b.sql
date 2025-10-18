-- Drop the restrictive profiles SELECT policy
DROP POLICY IF EXISTS "Users and admins can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Create a new policy that allows everyone to view basic profile information
-- This is needed so patients can see doctor names when booking appointments
CREATE POLICY "Anyone can view profiles"
ON public.profiles
FOR SELECT
USING (true);

-- Keep the update policy restrictive - users can only update their own profile
-- (existing policy should still be in place)