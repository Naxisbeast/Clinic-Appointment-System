import { useAuth } from '@/hooks/useAuth'
import { AppNavigation } from '@/components/layout/AppNavigation'
import { PatientDashboard } from '@/components/dashboard/PatientDashboard'
import { DoctorDashboard } from '@/components/dashboard/DoctorDashboard'
import { AdminDashboard } from '@/components/dashboard/AdminDashboard'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export const Dashboard = () => {
  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth')
    }
  }, [user, loading, navigate])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  const renderDashboard = () => {
    switch (profile.role) {
      case 'patient':
        return <PatientDashboard />
      case 'doctor':
        return <DoctorDashboard />
      case 'admin':
        return <AdminDashboard />
      default:
        return <PatientDashboard />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNavigation />
      {renderDashboard()}
    </div>
  )
}