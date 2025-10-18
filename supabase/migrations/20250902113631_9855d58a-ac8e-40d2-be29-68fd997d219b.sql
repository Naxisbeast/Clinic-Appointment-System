-- Fix security warnings: Update functions to have proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'role', 'patient')::user_role
    );
    
    -- Create role-specific records
    IF (NEW.raw_user_meta_data->>'role' = 'patient') THEN
        INSERT INTO public.patients (id) VALUES (NEW.id);
    ELSIF (NEW.raw_user_meta_data->>'role' = 'doctor') THEN
        INSERT INTO public.doctors (
            id, 
            specialization, 
            license_number
        ) VALUES (
            NEW.id,
            COALESCE(NEW.raw_user_meta_data->>'specialization', ''),
            COALESCE(NEW.raw_user_meta_data->>'license_number', '')
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;