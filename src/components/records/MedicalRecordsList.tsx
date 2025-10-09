import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, Calendar, User, Stethoscope, Plus, Eye, ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'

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

interface MedicalRecordsListProps {
  onAddRecord?: () => void
  onViewRecord?: (record: MedicalRecord) => void
}

export const MedicalRecordsList = ({ onAddRecord, onViewRecord }: MedicalRecordsListProps) => {
  const { user, profile } = useAuth()
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchMedicalRecords()
    }
  }, [user])

  const fetchMedicalRecords = async () => {
    try {
      setLoading(true)
      
      let query = supabase
        .from('medical_records')
        .select('*')
        .order('record_date', { ascending: false })
      
      // Filter based on user role
      if (profile?.role === 'patient') {
        query = query.eq('patient_id', user.id)
      } else if (profile?.role === 'doctor') {
        query = query.eq('doctor_id', user.id)
      }
      // Admin can see all records (no additional filter needed)
      
      const { data, error } = await query

      if (error) {
        console.error('Error fetching medical records:', error)
        return
      }

      if (data) {
        // Fetch profile data for each record
        const recordsWithProfiles = await Promise.all(
          data.map(async (record) => {
            const [doctorResult, patientResult] = await Promise.all([
              supabase
                .from('profiles')
                .select('full_name')
                .eq('id', record.doctor_id)
                .single(),
              supabase
                .from('profiles')
                .select('full_name')
                .eq('id', record.patient_id)
                .single()
            ])

            return {
              ...record,
              doctor_profile: doctorResult.data || undefined,
              patient_profile: patientResult.data || undefined
            }
          })
        )

        setRecords(recordsWithProfiles)
      }
    } catch (error) {
      console.error('Error fetching medical records:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRecordTypeColor = (type: string) => {
    switch (type) {
      case 'consultation': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'diagnosis': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'prescription': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'lab_result': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'imaging': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
      case 'vaccination': return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300'
      case 'surgery': return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const formatRecordType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Medical Records</h2>
          <p className="text-muted-foreground">
            {profile?.role === 'patient' ? 'Your medical history and records' : 
             profile?.role === 'doctor' ? 'Patient records you have created' :
             'All medical records in the system'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          {(profile?.role === 'doctor' || profile?.role === 'admin') && onAddRecord && (
            <Button onClick={onAddRecord}>
              <Plus className="h-4 w-4 mr-2" />
              Add Record
            </Button>
          )}
        </div>
      </div>

      {records.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Records Found</h3>
            <p className="text-muted-foreground text-center max-w-md">
              {profile?.role === 'patient' 
                ? 'No medical records have been created for you yet.'
                : 'No medical records have been created yet.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {records.map((record) => (
            <Card key={record.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg">{record.title}</CardTitle>
                      {record.is_confidential && (
                        <Badge variant="secondary" className="text-xs">
                          Confidential
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="line-clamp-2">
                      {record.description}
                    </CardDescription>
                  </div>
                  <Badge className={getRecordTypeColor(record.record_type)}>
                    {formatRecordType(record.record_type)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(record.record_date), 'MMM d, yyyy')}
                  </div>
                  {profile?.role !== 'patient' && record.patient_profile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      Patient: {record.patient_profile.full_name}
                    </div>
                  )}
                  {profile?.role === 'patient' && record.doctor_profile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Stethoscope className="h-4 w-4" />
                      Dr. {record.doctor_profile.full_name}
                    </div>
                  )}
                </div>
                
                {record.diagnosis && (
                  <div className="mb-3">
                    <h4 className="font-medium text-sm text-foreground mb-1">Diagnosis</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{record.diagnosis}</p>
                  </div>
                )}

                {record.treatment && (
                  <div className="mb-4">
                    <h4 className="font-medium text-sm text-foreground mb-1">Treatment</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{record.treatment}</p>
                  </div>
                )}

                <div className="flex justify-end">
                  {onViewRecord && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onViewRecord(record)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}