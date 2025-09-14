import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Bell, Mail, Calendar, X } from 'lucide-react'
import { toast } from 'sonner'

interface NotificationPreferences {
  email: boolean
  appointment_reminders: boolean
  appointment_confirmations: boolean
  cancellations: boolean
}

export const NotificationSettings = () => {
  const { user } = useAuth()
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email: true,
    appointment_reminders: true,
    appointment_confirmations: true,
    cancellations: true
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sendingTest, setSendingTest] = useState(false)

  useEffect(() => {
    if (user) {
      fetchPreferences()
    }
  }, [user])

  const fetchPreferences = async () => {
    if (!user) return

    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('notification_preferences')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('Error fetching notification preferences:', error)
      toast.error('Failed to load notification preferences')
    } else {
        if (data.notification_preferences) {
          setPreferences(data.notification_preferences as any)
        }
    }
    setLoading(false)
  }

  const updatePreferences = async () => {
    if (!user) return

    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ notification_preferences: preferences as any })
      .eq('id', user.id)

    if (error) {
      console.error('Error updating notification preferences:', error)
      toast.error('Failed to update preferences')
    } else {
      toast.success('Notification preferences updated successfully')
    }
    setSaving(false)
  }

  const handlePreferenceChange = (key: keyof NotificationPreferences, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const sendTestNotification = async () => {
    if (!user) return

    setSendingTest(true)
    try {
      const { data, error } = await supabase.functions.invoke('test-notifications', {
        body: { userId: user.id, type: 'test' }
      })

      if (error) {
        throw error
      }

      toast.success('Test notification sent! Check your email.')
    } catch (error) {
      console.error('Error sending test notification:', error)
      toast.error('Failed to send test notification')
    }
    setSendingTest(false)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-6 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bell className="h-5 w-5 mr-2" />
          Notification Preferences
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="email-notifications" className="font-medium">
                Email Notifications
              </Label>
            </div>
            <Switch
              id="email-notifications"
              checked={preferences.email}
              onCheckedChange={(checked) => handlePreferenceChange('email', checked)}
            />
          </div>
          <p className="text-sm text-muted-foreground ml-6">
            Receive notifications via email
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="appointment-confirmations" className="font-medium">
                Appointment Confirmations
              </Label>
            </div>
            <Switch
              id="appointment-confirmations"
              checked={preferences.appointment_confirmations}
              onCheckedChange={(checked) => handlePreferenceChange('appointment_confirmations', checked)}
              disabled={!preferences.email}
            />
          </div>
          <p className="text-sm text-muted-foreground ml-6">
            Get notified when appointments are booked or confirmed
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="appointment-reminders" className="font-medium">
                Appointment Reminders
              </Label>
            </div>
            <Switch
              id="appointment-reminders"
              checked={preferences.appointment_reminders}
              onCheckedChange={(checked) => handlePreferenceChange('appointment_reminders', checked)}
              disabled={!preferences.email}
            />
          </div>
          <p className="text-sm text-muted-foreground ml-6">
            Receive reminders 24 hours before your appointments
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <X className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="cancellations" className="font-medium">
                Cancellations & Changes
              </Label>
            </div>
            <Switch
              id="cancellations"
              checked={preferences.cancellations}
              onCheckedChange={(checked) => handlePreferenceChange('cancellations', checked)}
              disabled={!preferences.email}
            />
          </div>
          <p className="text-sm text-muted-foreground ml-6">
            Get notified about appointment cancellations and reschedules
          </p>
        </div>

        <div className="pt-4 border-t space-y-3">
          <Button 
            onClick={sendTestNotification}
            disabled={sendingTest || !preferences.email}
            variant="outline"
            className="w-full"
          >
            {sendingTest ? 'Sending...' : 'Send Test Notification'}
          </Button>
          
          <Button 
            onClick={updatePreferences}
            disabled={saving}
            className="w-full"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}