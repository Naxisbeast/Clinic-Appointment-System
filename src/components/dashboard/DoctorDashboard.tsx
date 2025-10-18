import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Users, Clock, TrendingUp, Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Appointment {
  id: string
  appointment_date: string
  appointment_time: string
  status: string
  reason_for_visit: string
  patient_profile: {
    full_name: string
  }
}

export const DoctorDashboard = () => {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([])
  const [totalPatients, setTotalPatients] = useState(0)

  useEffect(() => {
    if (user) {
      fetchTodayAppointments()
      fetchTotalPatients()
    }
  }, [user])

  const fetchTodayAppointments = async () => {
    if (!user) return
    
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('appointments')
      .select(`
        id,
        appointment_date,
        appointment_time,
        status,
        reason_for_visit,
        patient_profile:profiles!patient_id(full_name)
      `)
      .eq('doctor_id', user.id)
      .eq('appointment_date', today)
      .order('appointment_time')

    if (data) setTodayAppointments(data)
  }

  const fetchTotalPatients = async () => {
    if (!user) return
    
    const { count } = await supabase
      .from('appointments')
      .select('patient_id', { count: 'exact', head: true })
      .eq('doctor_id', user.id)

    if (count) setTotalPatients(count)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome Dr. {profile?.full_name}</h1>
          <p className="text-muted-foreground">Manage your patients and appointments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayAppointments.length}</div>
            <p className="text-xs text-muted-foreground">
              {todayAppointments.filter(a => a.status === 'completed').length} completed, {' '}
              {todayAppointments.filter(a => a.status !== 'completed' && a.status !== 'cancelled').length} remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPatients}</div>
            <p className="text-xs text-muted-foreground">Unique patients served</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Consultation</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28m</div>
            <p className="text-xs text-muted-foreground">2min less than average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$12,400</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Your appointments for today</CardDescription>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No appointments scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayAppointments.slice(0, 3).map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{apt.patient_profile.full_name}</p>
                      <p className="text-xs text-muted-foreground">{apt.reason_for_visit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{apt.appointment_time}</p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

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
              onClick={() => navigate('/doctor/schedule')}
            >
              <Calendar className="mr-2 h-4 w-4" />
              View Full Schedule
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/patient/records')}
            >
              <Users className="mr-2 h-4 w-4" />
              Patient Records
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/doctor/availability')}
            >
              <Clock className="mr-2 h-4 w-4" />
              Update Availability
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}