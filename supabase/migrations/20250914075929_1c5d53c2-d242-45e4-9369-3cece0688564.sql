-- Add notification preferences to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notification_preferences jsonb DEFAULT '{"email": true, "appointment_reminders": true, "appointment_confirmations": true, "cancellations": true}'::jsonb;

-- Create notifications table to track sent notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_type text NOT NULL,
  appointment_id uuid REFERENCES public.appointments(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  scheduled_for timestamp with time zone,
  sent_at timestamp with time zone,
  email_subject text,
  email_body text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for notifications
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update notifications" 
ON public.notifications 
FOR UPDATE 
USING (true);

-- Create trigger for notifications timestamps
CREATE TRIGGER update_notifications_updated_at
BEFORE UPDATE ON public.notifications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to schedule appointment confirmation notification
CREATE OR REPLACE FUNCTION schedule_appointment_confirmation(appointment_id uuid)
RETURNS void AS $$
DECLARE
  appointment_row public.appointments%ROWTYPE;
  patient_profile public.profiles%ROWTYPE;
  doctor_profile public.profiles%ROWTYPE;
BEGIN
  -- Get appointment details
  SELECT * INTO appointment_row FROM public.appointments WHERE id = appointment_id;
  
  -- Get patient and doctor profiles
  SELECT * INTO patient_profile FROM public.profiles WHERE id = appointment_row.patient_id;
  SELECT * INTO doctor_profile FROM public.profiles WHERE id = appointment_row.doctor_id;
  
  -- Schedule patient notification
  INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
  VALUES (
    appointment_row.patient_id,
    'appointment_confirmation',
    appointment_id,
    now(),
    'Appointment Confirmation - ' || appointment_row.appointment_date || ' at ' || appointment_row.appointment_time,
    'Your appointment with Dr. ' || doctor_profile.full_name || ' has been scheduled for ' || appointment_row.appointment_date || ' at ' || appointment_row.appointment_time || '.'
  );
  
  -- Schedule doctor notification
  INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
  VALUES (
    appointment_row.doctor_id,
    'new_booking',
    appointment_id,
    now(),
    'New Appointment Booking - ' || appointment_row.appointment_date || ' at ' || appointment_row.appointment_time,
    'You have a new appointment with ' || patient_profile.full_name || ' scheduled for ' || appointment_row.appointment_date || ' at ' || appointment_row.appointment_time || '.'
  );
END;
$$ LANGUAGE plpgsql;

-- Create function to schedule appointment reminder (24h before)
CREATE OR REPLACE FUNCTION schedule_appointment_reminder(appointment_id uuid)
RETURNS void AS $$
DECLARE
  appointment_row public.appointments%ROWTYPE;
  patient_profile public.profiles%ROWTYPE;
  doctor_profile public.profiles%ROWTYPE;
  reminder_time timestamp with time zone;
BEGIN
  -- Get appointment details
  SELECT * INTO appointment_row FROM public.appointments WHERE id = appointment_id;
  
  -- Calculate reminder time (24 hours before appointment)
  reminder_time := (appointment_row.appointment_date + appointment_row.appointment_time)::timestamp - interval '24 hours';
  
  -- Only schedule if reminder time is in the future
  IF reminder_time > now() THEN
    -- Get patient and doctor profiles
    SELECT * INTO patient_profile FROM public.profiles WHERE id = appointment_row.patient_id;
    SELECT * INTO doctor_profile FROM public.profiles WHERE id = appointment_row.doctor_id;
    
    -- Schedule patient reminder
    INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
    VALUES (
      appointment_row.patient_id,
      'appointment_reminder',
      appointment_id,
      reminder_time,
      'Appointment Reminder - Tomorrow at ' || appointment_row.appointment_time,
      'This is a reminder that you have an appointment with Dr. ' || doctor_profile.full_name || ' tomorrow (' || appointment_row.appointment_date || ') at ' || appointment_row.appointment_time || '.'
    );
    
    -- Schedule doctor reminder
    INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
    VALUES (
      appointment_row.doctor_id,
      'appointment_reminder',
      appointment_id,
      reminder_time,
      'Appointment Reminder - Tomorrow at ' || appointment_row.appointment_time,
      'This is a reminder that you have an appointment with ' || patient_profile.full_name || ' tomorrow (' || appointment_row.appointment_date || ') at ' || appointment_row.appointment_time || '.'
    );
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function for appointment changes
CREATE OR REPLACE FUNCTION handle_appointment_changes()
RETURNS trigger AS $$
BEGIN
  -- Handle new appointments
  IF TG_OP = 'INSERT' THEN
    PERFORM schedule_appointment_confirmation(NEW.id);
    PERFORM schedule_appointment_reminder(NEW.id);
    RETURN NEW;
  END IF;
  
  -- Handle status changes
  IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
    -- Handle cancellations
    IF NEW.status = 'cancelled' THEN
      -- Schedule cancellation notifications
      INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
      SELECT 
        NEW.patient_id,
        'appointment_cancelled',
        NEW.id,
        now(),
        'Appointment Cancelled - ' || NEW.appointment_date || ' at ' || NEW.appointment_time,
        'Your appointment scheduled for ' || NEW.appointment_date || ' at ' || NEW.appointment_time || ' has been cancelled.'
      WHERE EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.patient_id);
      
      INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
      SELECT 
        NEW.doctor_id,
        'appointment_cancelled',
        NEW.id,
        now(),
        'Appointment Cancelled - ' || NEW.appointment_date || ' at ' || NEW.appointment_time,
        'The appointment scheduled for ' || NEW.appointment_date || ' at ' || NEW.appointment_time || ' has been cancelled.'
      WHERE EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.doctor_id);
    END IF;
    
    -- Handle reschedules (date or time changed)
    IF (OLD.appointment_date != NEW.appointment_date OR OLD.appointment_time != NEW.appointment_time) THEN
      -- Schedule reschedule notifications
      INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
      SELECT 
        NEW.patient_id,
        'appointment_rescheduled',
        NEW.id,
        now(),
        'Appointment Rescheduled - Now ' || NEW.appointment_date || ' at ' || NEW.appointment_time,
        'Your appointment has been rescheduled from ' || OLD.appointment_date || ' at ' || OLD.appointment_time || ' to ' || NEW.appointment_date || ' at ' || NEW.appointment_time || '.'
      WHERE EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.patient_id);
      
      INSERT INTO public.notifications (user_id, notification_type, appointment_id, scheduled_for, email_subject, email_body)
      SELECT 
        NEW.doctor_id,
        'appointment_rescheduled',
        NEW.id,
        now(),
        'Appointment Rescheduled - Now ' || NEW.appointment_date || ' at ' || NEW.appointment_time,
        'The appointment has been rescheduled from ' || OLD.appointment_date || ' at ' || OLD.appointment_time || ' to ' || NEW.appointment_date || ' at ' || NEW.appointment_time || '.'
      WHERE EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.doctor_id);
      
      -- Schedule new reminders for rescheduled appointment
      PERFORM schedule_appointment_reminder(NEW.id);
    END IF;
    
    RETURN NEW;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for appointment changes
DROP TRIGGER IF EXISTS appointment_notification_trigger ON public.appointments;
CREATE TRIGGER appointment_notification_trigger
  AFTER INSERT OR UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION handle_appointment_changes();