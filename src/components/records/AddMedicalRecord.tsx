import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'

interface Patient {
  id: string
  full_name: string
  email: string
}

interface AddMedicalRecordProps {
  onBack: () => void
  onRecordAdded: () => void
  patientId?: string // Optional - if provided, record is for specific patient
}

export const AddMedicalRecord = ({ onBack, onRecordAdded, patientId }: AddMedicalRecordProps) => {
  const { user } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedPatientId, setSelectedPatientId] = useState(patientId || '')
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    record_type: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    record_date: new Date().toISOString().split('T')[0],
    is_confidential: false
  })

  useEffect(() => {
    if (!patientId) {
      fetchPatients()
    }
  }, [patientId])

  const fetchPatients = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'patient')
        .order('full_name')

      if (error) {
        console.error('Error fetching patients:', error)
        return
      }

      setPatients(data || [])
    } catch (error) {
      console.error('Error fetching patients:', error)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      toast.error('You must be logged in to create records')
      return
    }

    if (!selectedPatientId) {
      toast.error('Please select a patient')
      return
    }

    if (!formData.title || !formData.record_type) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      
      const { error } = await supabase
        .from('medical_records')
        .insert({
          patient_id: selectedPatientId,
          doctor_id: user.id,
          title: formData.title,
          description: formData.description,
          record_type: formData.record_type,
          diagnosis: formData.diagnosis,
          treatment: formData.treatment,
          notes: formData.notes,
          record_date: formData.record_date,
          is_confidential: formData.is_confidential
        })

      if (error) {
        console.error('Error creating medical record:', error)
        toast.error('Failed to create medical record')
        return
      }

      toast.success('Medical record created successfully')
      onRecordAdded()
    } catch (error) {
      console.error('Error creating medical record:', error)
      toast.error('Failed to create medical record')
    } finally {
      setLoading(false)
    }
  }

  const recordTypes = [
    { value: 'consultation', label: 'Consultation' },
    { value: 'diagnosis', label: 'Diagnosis' },
    { value: 'prescription', label: 'Prescription' },
    { value: 'lab_result', label: 'Lab Result' },
    { value: 'imaging', label: 'Imaging' },
    { value: 'vaccination', label: 'Vaccination' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'other', label: 'Other' }
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Records
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Add Medical Record</h2>
          <p className="text-muted-foreground">Create a new medical record for a patient</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Record Details</CardTitle>
          <CardDescription>
            Fill in the details for the new medical record
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {!patientId && (
              <div className="space-y-2">
                <Label htmlFor="patient">Patient *</Label>
                <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.full_name} ({patient.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter record title"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="record_type">Record Type *</Label>
                <Select 
                  value={formData.record_type} 
                  onValueChange={(value) => handleInputChange('record_type', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select record type" />
                  </SelectTrigger>
                  <SelectContent>
                    {recordTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="record_date">Record Date</Label>
              <Input
                id="record_date"
                type="date"
                value={formData.record_date}
                onChange={(e) => handleInputChange('record_date', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Brief description of the record"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="diagnosis">Diagnosis</Label>
              <Textarea
                id="diagnosis"
                value={formData.diagnosis}
                onChange={(e) => handleInputChange('diagnosis', e.target.value)}
                placeholder="Medical diagnosis details"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="treatment">Treatment</Label>
              <Textarea
                id="treatment"
                value={formData.treatment}
                onChange={(e) => handleInputChange('treatment', e.target.value)}
                placeholder="Treatment provided or recommended"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Any additional notes or observations"
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_confidential"
                checked={formData.is_confidential}
                onCheckedChange={(checked) => handleInputChange('is_confidential', checked)}
              />
              <Label htmlFor="is_confidential">Mark as confidential</Label>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={onBack}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Creating...' : 'Create Record'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}