import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { AppNavigation } from '@/components/layout/AppNavigation'
import { MedicalRecordsList } from '@/components/records/MedicalRecordsList'
import { AddMedicalRecord } from '@/components/records/AddMedicalRecord'
import { MedicalRecordDetails } from '@/components/records/MedicalRecordDetails'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

interface MedicalRecord {
  id: string
  title: string
  description: string
  record_type: string
  record_date: string
  diagnosis: string
  treatment: string
  is_confidential: boolean
  doctor_id: string
  patient_id: string
  doctor_profile?: {
    full_name: string
  }
  patient_profile?: {
    full_name: string
  }
}

export const PatientRecords = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [view, setView] = useState<'list' | 'add' | 'details'>('list')
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)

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

  if (!user) {
    return null
  }

  const handleAddRecord = () => {
    setView('add')
  }

  const handleViewRecord = (record: MedicalRecord) => {
    setSelectedRecord(record)
    setView('details')
  }

  const handleBackToList = () => {
    setView('list')
    setSelectedRecord(null)
  }

  const handleRecordAdded = () => {
    setView('list')
  }

  const renderContent = () => {
    switch (view) {
      case 'add':
        return (
          <AddMedicalRecord 
            onBack={handleBackToList}
            onRecordAdded={handleRecordAdded}
          />
        )
      case 'details':
        return selectedRecord ? (
          <MedicalRecordDetails 
            recordId={selectedRecord.id}
            onBack={handleBackToList}
          />
        ) : (
          <div className="text-center p-8">
            <p className="text-muted-foreground">Record not found</p>
          </div>
        )
      default:
        return (
          <MedicalRecordsList 
            onAddRecord={handleAddRecord}
            onViewRecord={handleViewRecord}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNavigation />
      <div className="container mx-auto px-4 py-6">
        {renderContent()}
      </div>
    </div>
  )
}