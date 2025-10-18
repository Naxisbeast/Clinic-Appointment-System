import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { NotificationSettings as NotificationSettingsComponent } from '@/components/notifications/NotificationSettings'

export default function NotificationSettings() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-2xl">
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
              <h1 className="text-3xl font-bold text-foreground">Notification Settings</h1>
              <p className="text-muted-foreground">Manage your notification preferences</p>
            </div>
          </div>
        </div>

        <NotificationSettingsComponent />
      </div>
    </div>
  )
}