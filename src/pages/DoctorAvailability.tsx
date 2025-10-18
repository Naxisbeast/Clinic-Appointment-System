import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Clock, Save } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

interface DaySchedule {
  enabled: boolean
  start: string
  end: string
}

interface WorkingHours {
  [key: string]: DaySchedule
  monday: DaySchedule
  tuesday: DaySchedule
  wednesday: DaySchedule  
  thursday: DaySchedule
  friday: DaySchedule
  saturday: DaySchedule
  sunday: DaySchedule
}

const defaultHours = {
  enabled: true,
  start: '09:00',
  end: '17:00'
}

export const DoctorAvailability = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [workingHours, setWorkingHours] = useState<WorkingHours>({
    monday: defaultHours,
    tuesday: defaultHours,
    wednesday: defaultHours,
    thursday: defaultHours,
    friday: defaultHours,
    saturday: { enabled: false, start: '09:00', end: '17:00' },
    sunday: { enabled: false, start: '09:00', end: '17:00' }
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      fetchWorkingHours()
    }
  }, [user])

  const fetchWorkingHours = async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('doctors')
      .select('working_hours')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('Error fetching working hours:', error)
    } else if (data?.working_hours) {
      // Merge fetched data with default hours to ensure all days have the required structure
      const fetchedHours = data.working_hours as any
      setWorkingHours({
        monday: fetchedHours?.monday || defaultHours,
        tuesday: fetchedHours?.tuesday || defaultHours,
        wednesday: fetchedHours?.wednesday || defaultHours,
        thursday: fetchedHours?.thursday || defaultHours,
        friday: fetchedHours?.friday || defaultHours,
        saturday: fetchedHours?.saturday || { enabled: false, start: '09:00', end: '17:00' },
        sunday: fetchedHours?.sunday || { enabled: false, start: '09:00', end: '17:00' }
      })
    }
  }

  const saveWorkingHours = async () => {
    if (!user) return

    setLoading(true)
    const { error } = await supabase
      .from('doctors')
      .update({ working_hours: workingHours as any })
      .eq('id', user.id)

    if (error) {
      toast.error('Error saving availability')
      console.error(error)
    } else {
      toast.success('Availability updated successfully!')
    }
    setLoading(false)
  }

  const updateDaySchedule = (day: keyof WorkingHours, field: 'enabled' | 'start' | 'end', value: boolean | string) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }))
  }

  const days = [
    { key: 'monday' as keyof WorkingHours, label: 'Monday' },
    { key: 'tuesday' as keyof WorkingHours, label: 'Tuesday' },
    { key: 'wednesday' as keyof WorkingHours, label: 'Wednesday' },
    { key: 'thursday' as keyof WorkingHours, label: 'Thursday' },
    { key: 'friday' as keyof WorkingHours, label: 'Friday' },
    { key: 'saturday' as keyof WorkingHours, label: 'Saturday' },
    { key: 'sunday' as keyof WorkingHours, label: 'Sunday' }
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Button
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              className="mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Manage Availability</h1>
              <p className="text-muted-foreground">Set your working hours for each day of the week</p>
            </div>
          </div>
          <Button onClick={saveWorkingHours} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Weekly Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {days.map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <Switch
                    checked={workingHours[key].enabled}
                    onCheckedChange={(enabled) => updateDaySchedule(key, 'enabled', enabled)}
                  />
                  <Label className="w-20 font-medium">{label}</Label>
                </div>
                
                {workingHours[key].enabled && (
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">From:</Label>
                      <Input
                        type="time"
                        value={workingHours[key].start}
                        onChange={(e) => updateDaySchedule(key, 'start', e.target.value)}
                        className="w-24"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">To:</Label>
                      <Input
                        type="time"
                        value={workingHours[key].end}
                        onChange={(e) => updateDaySchedule(key, 'end', e.target.value)}
                        className="w-24"
                      />
                    </div>
                  </div>
                )}
                
                {!workingHours[key].enabled && (
                  <span className="text-muted-foreground text-sm">Not available</span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}