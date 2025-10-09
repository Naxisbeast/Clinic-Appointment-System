import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Doctor {
  id: string
  specialization: string
  consultation_fee: number | null
  profiles: {
    full_name: string
  }
}

export const BookAppointment = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [selectedDoctor, setSelectedDoctor] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ]

  useEffect(() => {
    fetchDoctors()
  }, [])

  const fetchDoctors = async () => {
    try {
      const { data: doctorData, error: doctorError } = await supabase
        .from('doctors')
        .select('id, specialization, consultation_fee')
        .eq('is_available', true)

      if (doctorError) {
        toast.error('Error fetching doctors')
        console.error('Doctor fetch error:', doctorError)
        return
      }

      if (!doctorData || doctorData.length === 0) {
        console.log('No available doctors found')
        setDoctors([])
        return
      }

      // Fetch profile data for each doctor
      const doctorsWithProfiles = await Promise.all(
        doctorData.map(async (doctor) => {
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', doctor.id)
            .single()

          if (profileError) {
            console.error('Profile fetch error for doctor:', doctor.id, profileError)
          }

          return {
            ...doctor,
            profiles: profileData || { full_name: 'Unknown' }
          }
        })
      )

      setDoctors(doctorsWithProfiles)
    } catch (error) {
      console.error('Unexpected error fetching doctors:', error)
      toast.error('Error loading doctors')
    }
  }

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !user) {
      toast.error('Please fill in all fields')
      return
    }

    setLoading(true)

    const appointmentDateTime = new Date(selectedDate)
    const [hours, minutes] = selectedTime.split(':')
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes))

    // Check for existing appointments at the same time
    const { data: existingAppointment } = await supabase
      .from('appointments')
      .select('id')
      .eq('doctor_id', selectedDoctor)
      .eq('appointment_date', selectedDate.toISOString().split('T')[0])
      .eq('appointment_time', selectedTime)
      .neq('status', 'cancelled')

    if (existingAppointment && existingAppointment.length > 0) {
      toast.error('This time slot is already booked. Please choose another time.')
      setLoading(false)
      return
    }

    const { error } = await supabase
      .from('appointments')
      .insert({
        patient_id: user.id,
        doctor_id: selectedDoctor,
        appointment_date: selectedDate.toISOString().split('T')[0],
        appointment_time: selectedTime,
        status: 'scheduled',
        reason_for_visit: 'General consultation'
      })

    if (error) {
      toast.error('Error booking appointment')
      console.error(error)
    } else {
      toast.success('Appointment booked successfully!')
      navigate('/dashboard')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Book Appointment</h1>
            <p className="text-muted-foreground">Schedule your visit with our healthcare professionals</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Appointment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="doctor">Select Doctor</Label>
              <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      Dr. {doctor.profiles.full_name} - {doctor.specialization}
                      {doctor.consultation_fee && ` - $${doctor.consultation_fee}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Select Date</Label>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={(date) => date < new Date() || date.getDay() === 0 || date.getDay() === 6}
                className="rounded-md border"
              />
            </div>

            <div>
              <Label htmlFor="time">Select Time</Label>
              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a time slot" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleBookAppointment} 
              disabled={loading || !selectedDoctor || !selectedDate || !selectedTime}
              className="w-full"
            >
              {loading ? 'Booking...' : 'Book Appointment'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}