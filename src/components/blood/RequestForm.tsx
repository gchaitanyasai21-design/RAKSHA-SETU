'use client'

import { useState, useEffect } from 'react'
import { Droplets, X, RefreshCw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { BloodGroup, BloodRequest } from '@/types'
import { BLOOD_GROUPS } from '@/lib/constants'
import toast from 'react-hot-toast'

interface RequestFormProps {
  userId: string
  userLocation: [number, number] | null
  onRequestCreated: () => void
}

export const RequestForm: React.FC<RequestFormProps> = ({ userId, userLocation, onRequestCreated }) => {
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [activeRequests, setActiveRequests] = useState<BloodRequest[]>([])
  const [formData, setFormData] = useState({
    patient_name: '',
    blood_group: '' as BloodGroup | '',
    units_needed: 1,
    urgency: '',
    hospital_name: '',
    hospital_address: '',
    contact_phone: '',
    contact_name: '',
    notes: '',
  })

  const urgencyOptions = [
    { value: 'immediate', label: 'Immediate (Critical)' },
    { value: '6hours', label: 'Within 6 Hours' },
    { value: '24hours', label: 'Within 24 Hours' },
    { value: 'scheduled', label: 'Scheduled' },
  ]

  const fetchActiveRequests = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('requester_id', userId)
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      if (error) throw error
      setActiveRequests(data || [])
    } catch (error) {
      console.error('Error fetching active requests:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveRequests()
  }, [userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.patient_name.trim()) {
      toast.error('Patient name is required')
      return
    }
    if (!formData.blood_group) {
      toast.error('Blood group is required')
      return
    }
    if (formData.units_needed < 1 || formData.units_needed > 10) {
      toast.error('Units needed must be between 1 and 10')
      return
    }
    if (!formData.urgency) {
      toast.error('Urgency level is required')
      return
    }
    if (!formData.contact_phone.trim()) {
      toast.error('Contact phone is required')
      return
    }

    setSubmitting(true)

    try {
      const { error } = await supabase.from('blood_requests').insert({
        requester_id: userId,
        patient_name: formData.patient_name,
        blood_group: formData.blood_group,
        units_needed: formData.units_needed,
        urgency: formData.urgency,
        hospital_name: formData.hospital_name || null,
        hospital_address: formData.hospital_address || null,
        contact_phone: formData.contact_phone,
        contact_name: formData.contact_name || null,
        notes: formData.notes || null,
        latitude: userLocation?.[0] || null,
        longitude: userLocation?.[1] || null,
        status: 'active',
      })

      if (error) throw error

      toast.success('🩸 Blood request created! Searching for donors...')
      
      // Reset form
      setFormData({
        patient_name: '',
        blood_group: '',
        units_needed: 1,
        urgency: '',
        hospital_name: '',
        hospital_address: '',
        contact_phone: '',
        contact_name: '',
        notes: '',
      })

      onRequestCreated()
      fetchActiveRequests()
    } catch (error) {
      console.error('Error creating blood request:', error)
      toast.error('Failed to create blood request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('blood_requests')
        .update({ status: 'cancelled' })
        .eq('id', requestId)

      if (error) throw error

      toast.success('Blood request cancelled')
      fetchActiveRequests()
    } catch (error) {
      console.error('Error cancelling request:', error)
      toast.error('Failed to cancel request')
    }
  }

  const getUrgencyBadge = (urgency: string) => {
    const urgencyColors: Record<string, any> = {
      immediate: { variant: 'danger' as const, pulse: true },
      '6hours': { variant: 'warning' as const, pulse: false },
      '24hours': { variant: 'info' as const, pulse: false },
      scheduled: { variant: 'success' as const, pulse: false },
    }
    const config = urgencyColors[urgency] || urgencyColors.scheduled
    return <Badge variant={config.variant} size="sm" pulse={config.pulse}>{urgency}</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Request Form */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <Droplets className="w-6 h-6 text-rose-500" />
          <h2 className="text-xl font-bold text-slate-50">Request Blood</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Patient Name"
              placeholder="Enter patient name"
              value={formData.patient_name}
              onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
              required
            />

            <Select
              label="Blood Group Required"
              placeholder="Select blood group"
              options={BLOOD_GROUPS.map(group => ({ value: group, label: group }))}
              value={formData.blood_group}
              onChange={(e) => setFormData({ ...formData, blood_group: e.target.value as BloodGroup })}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Units Needed"
              type="number"
              min={1}
              max={10}
              value={formData.units_needed}
              onChange={(e) => setFormData({ ...formData, units_needed: parseInt(e.target.value) || 1 })}
              required
            />

            <Select
              label="Urgency Level"
              placeholder="Select urgency"
              options={urgencyOptions}
              value={formData.urgency}
              onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Hospital Name"
              placeholder="Hospital name (optional)"
              value={formData.hospital_name}
              onChange={(e) => setFormData({ ...formData, hospital_name: e.target.value })}
            />

            <Input
              label="Hospital Address"
              placeholder="Hospital address (optional)"
              value={formData.hospital_address}
              onChange={(e) => setFormData({ ...formData, hospital_address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Contact Phone"
              type="tel"
              placeholder="Your contact number"
              value={formData.contact_phone}
              onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
              required
            />

            <Input
              label="Contact Name"
              placeholder="Your name (optional)"
              value={formData.contact_name}
              onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Additional Notes</label>
            <textarea
              placeholder="Any additional information (optional)"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-50 placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none"
              rows={3}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={submitting}
            icon={Droplets}
          >
            Submit Blood Request
          </Button>
        </form>
      </GlassCard>

      {/* Active Requests */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-50">Your Active Requests</h3>
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchActiveRequests}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="md" />
          </div>
        ) : activeRequests.length === 0 ? (
          <GlassCard>
            <div className="text-center py-8 text-slate-400">
              <Droplets className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No active blood requests</p>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {activeRequests.map((request) => (
              <GlassCard key={request.id} hover>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="danger" size="sm">{request.blood_group}</Badge>
                      <span className="text-sm text-slate-300">{request.units_needed} unit(s)</span>
                      {getUrgencyBadge(request.urgency)}
                    </div>
                    <p className="text-sm text-slate-400 mb-1">
                      {request.hospital_name || 'Hospital not specified'}
                    </p>
                    {request.hospital_address && (
                      <p className="text-xs text-slate-500">{request.hospital_address}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="info" size="sm">Active</Badge>
                      <span className="text-xs text-slate-500">
                        Contact: {request.contact_phone}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={X}
                    onClick={() => handleCancelRequest(request.id)}
                  >
                    Cancel
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
