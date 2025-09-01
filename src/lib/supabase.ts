import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for database tables
export interface Profile {
  id: string
  email: string
  full_name: string
  role: 'patient' | 'doctor' | 'admin'
  phone?: string
  created_at: string
  updated_at: string
}

export interface Patient {
  id: string
  date_of_birth?: string
  gender?: string
  address?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  medical_history?: string
  allergies?: string
  current_medications?: string
  insurance_provider?: string
  insurance_number?: string
}

export interface Doctor {
  id: string
  specialization: string
  license_number: string
  years_of_experience?: number
  education?: string
  consultation_fee?: number
  bio?: string
  is_available: boolean
  working_hours: Record<string, { start: string; end: string } | null>
}

export interface Appointment {
  id: string
  patient_id: string
  doctor_id: string
  appointment_date: string
  appointment_time: string
  duration_minutes: number
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
  reason_for_visit?: string
  prescription?: string
  diagnosis?: string
  created_at: string
  updated_at: string
}

export interface ClinicSettings {
  id: string
  clinic_name: string
  clinic_address?: string
  clinic_phone?: string
  clinic_email?: string
  working_days: string[]
  appointment_duration: number
  advance_booking_days: number
  cancellation_hours: number
  created_at: string
  updated_at: string
}