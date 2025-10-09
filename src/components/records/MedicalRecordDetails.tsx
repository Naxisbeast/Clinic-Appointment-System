import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Calendar, User, Stethoscope, FileText, Shield } from 'lucide-react'
import { format } from 'date-fns'

interface MedicalRecord {
  id: string
  title: string
  description: string
  record_type: string
  record_date: string
  diagnosis: string
  treatment: string
  notes: string
  is_confidential: boolean
  medications: any
  lab_results: any
  vital_signs: any
  attachments: any
  created_at: string
  updated_at: string
  doctor_profile?: {
    full_name: string
  }
  patient_profile?: {
    full_name: string
    email?: string
  }
}

interface Prescription {
  id: string
  medication_name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
  start_date: string
  end_date: string
  is_active: boolean
}

interface MedicalRecordDetailsProps {
  recordId: string
  onBack: () => void
}

export const MedicalRecordDetails = ({ recordId, onBack }: MedicalRecordDetailsProps) => {
  const [record, setRecord] = useState<MedicalRecord | null>(null)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (recordId) {
      fetchRecordDetails()
      fetchPrescriptions()
    }
  }, [recordId])

  const fetchRecordDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .select('*')
        .eq('id', recordId)
        .single()

      if (error) {
        console.error('Error fetching medical record:', error)
        return
      }

      if (data) {
        // Fetch doctor profile separately
        const { data: doctorData, error: doctorError } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', data.doctor_id)
          .single()

        // Fetch patient profile separately  
        const { data: patientData, error: patientError } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', data.patient_id)
          .single()

        setRecord({
          ...data,
          doctor_profile: (!doctorError && doctorData) ? doctorData : undefined,
          patient_profile: (!patientError && patientData) ? patientData : undefined
        })
      }
    } catch (error) {
      console.error('Error fetching medical record:', error)
    }
  }

  const fetchPrescriptions = async () => {
    try {
      const { data, error } = await supabase
        .from('prescriptions')
        .select('*')
        .eq('medical_record_id', recordId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching prescriptions:', error)
        return
      }

      setPrescriptions(data || [])
    } catch (error) {
      console.error('Error fetching prescriptions:', error)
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

  if (!record) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Medical record not found</p>
        <Button onClick={onBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Records
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Records
        </Button>
        <Button variant="outline" size="sm" onClick={() => window.location.href = '/dashboard'}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-foreground">{record.title}</h1>
            {record.is_confidential && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                Confidential
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Badge className={getRecordTypeColor(record.record_type)}>
              {formatRecordType(record.record_type)}
            </Badge>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {format(new Date(record.record_date), 'MMMM d, yyyy')}
            </div>
          </div>
        </div>
      </div>

      {/* Patient and Doctor Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {record.patient_profile && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <span className="font-medium">Name:</span> {record.patient_profile.full_name}
                </div>
                <div>
                  <span className="font-medium">Email:</span> {record.patient_profile.email}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {record.doctor_profile && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Attending Physician
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <span className="font-medium">Doctor:</span> Dr. {record.doctor_profile.full_name}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Record Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Record Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {record.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{record.description}</p>
            </div>
          )}

          {record.diagnosis && (
            <div>
              <h3 className="font-semibold mb-2">Diagnosis</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{record.diagnosis}</p>
            </div>
          )}

          {record.treatment && (
            <div>
              <h3 className="font-semibold mb-2">Treatment</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{record.treatment}</p>
            </div>
          )}

          {record.notes && (
            <div>
              <h3 className="font-semibold mb-2">Additional Notes</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{record.notes}</p>
            </div>
          )}

          {/* Vital Signs */}
          {record.vital_signs && Object.keys(record.vital_signs).length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Vital Signs</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(record.vital_signs).map(([key, value]) => (
                  <div key={key} className="bg-muted/50 p-3 rounded-md">
                    <div className="text-sm font-medium capitalize">{key.replace('_', ' ')}</div>
                    <div className="text-lg font-semibold">{String(value)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lab Results */}
          {record.lab_results && Object.keys(record.lab_results).length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Lab Results</h3>
              <div className="space-y-2">
                {Object.entries(record.lab_results).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center py-2 border-b">
                    <span className="font-medium capitalize">{key.replace('_', ' ')}</span>
                    <span>{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prescriptions */}
      {prescriptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Prescriptions</CardTitle>
            <CardDescription>Medications prescribed for this visit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <div key={prescription.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold text-lg">{prescription.medication_name}</h4>
                      <p className="text-muted-foreground">
                        {prescription.dosage} - {prescription.frequency}
                      </p>
                    </div>
                    <Badge variant={prescription.is_active ? 'default' : 'secondary'}>
                      {prescription.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {prescription.duration && (
                      <div>
                        <span className="font-medium">Duration:</span> {prescription.duration}
                      </div>
                    )}
                    <div>
                      <span className="font-medium">Start Date:</span>{' '}
                      {format(new Date(prescription.start_date), 'MMM d, yyyy')}
                    </div>
                    {prescription.end_date && (
                      <div>
                        <span className="font-medium">End Date:</span>{' '}
                        {format(new Date(prescription.end_date), 'MMM d, yyyy')}
                      </div>
                    )}
                  </div>
                  
                  {prescription.instructions && (
                    <div className="mt-3">
                      <span className="font-medium">Instructions:</span>
                      <p className="text-muted-foreground mt-1">{prescription.instructions}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Record Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Record Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div>
              <span className="font-medium">Created:</span>{' '}
              {format(new Date(record.created_at), 'MMM d, yyyy h:mm a')}
            </div>
            <div>
              <span className="font-medium">Last Updated:</span>{' '}
              {format(new Date(record.updated_at), 'MMM d, yyyy h:mm a')}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}