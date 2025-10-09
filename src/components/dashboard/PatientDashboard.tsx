import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, User, FileText, Clock, Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Appointment {
  id: string
  appointment_date: string
  appointment_time: string
  status: string
  doctor_profile: {
    full_name: string
  }
}

export const PatientDashboard = () => {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [recordsCount, setRecordsCount] = useState(0)

  useEffect(() => {
    if (user) {
      fetchAppointments()
      fetchRecordsCount()
    }
  }, [user])

  const fetchAppointments = async () => {
    if (!user) return
    
    const { data } = await supabase
      .from('appointments')
      .select(`
        id,
        appointment_date,
        appointment_time,
        status,
        doctor_profile:profiles!doctor_id(full_name)
      `)
      .eq('patient_id', user.id)
      .gte('appointment_date', new Date().toISOString().split('T')[0])
      .order('appointment_date')
      .limit(5)

    if (data) setAppointments(data)
  }

  const fetchRecordsCount = async () => {
    if (!user) return
    
    const { count } = await supabase
      .from('medical_records')
      .select('*', { count: 'exact', head: true })
      .eq('patient_id', user.id)

    if (count) setRecordsCount(count)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {profile?.full_name}</h1>
          <p className="text-muted-foreground">Manage your healthcare appointments and records</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.length}</div>
            <p className="text-xs text-muted-foreground">
              {appointments.length > 0 
                ? `Next: ${new Date(appointments[0].appointment_date).toLocaleDateString()}` 
                : 'No upcoming appointments'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Medical Records</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recordsCount}</div>
            <p className="text-xs text-muted-foreground">Documents available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Visit</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-xs text-muted-foreground">days ago</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile Status</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85%</div>
            <p className="text-xs text-muted-foreground">Complete</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
          <Button
            onClick={() => navigate('/notification-settings')}
            variant="outline"
            className="w-full"
          >
            <Bell className="h-4 w-4 mr-2" />
            Notification Settings
          </Button>
          <Button
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/book-appointment')}
            >
              <Calendar className="mr-2 h-4 w-4" />
              Book New Appointment
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/patient/records')}
            >
              <FileText className="mr-2 h-4 w-4" />
              View Medical Records
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/profile')}
            >
              <User className="mr-2 h-4 w-4" />
              Update Profile
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
            <CardDescription>Your scheduled healthcare visits</CardDescription>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No upcoming appointments</p>
                <Button 
                  variant="link" 
                  onClick={() => navigate('/book-appointment')}
                  className="mt-2"
                >
                  Book your first appointment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((apt) => (
                  <div key={apt.id} className="flex items-center space-x-4">
                    <div className={`w-2 h-2 rounded-full ${
                      apt.status === 'completed' ? 'bg-green-500' : 
                      apt.status === 'confirmed' ? 'bg-blue-500' : 
                      'bg-yellow-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        Dr. {apt.doctor_profile?.full_name || 'Unknown Doctor'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(apt.appointment_date).toLocaleDateString()} at {apt.appointment_time} - {apt.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}