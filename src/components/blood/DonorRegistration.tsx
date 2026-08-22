'use client'

import { useState, useEffect } from 'react'
import { Droplets, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { BloodGroup, BloodDonor } from '@/types'
import { BLOOD_GROUPS, MIN_DONATION_GAP_DAYS } from '@/lib/constants'
import toast from 'react-hot-toast'

interface DonorRegistrationProps {
  userId: string
  userLocation: [number, number] | null
}

export const DonorRegistration: React.FC<DonorRegistrationProps> = ({ userId, userLocation }) => {
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [existingDonor, setExistingDonor] = useState<BloodDonor | null>(null)
  const [showWarning, setShowWarning] = useState(false)
  const [formData, setFormData] = useState({
    blood_group: '' as BloodGroup | '',
    phone: '',
    whatsapp: '',
    is_available: true,
    last_donation_date: '',
    health_conditions: '',
  })

  const fetchExistingDonor = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('blood_donors')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (data) {
        setExistingDonor(data)
        setFormData({
          blood_group: data.blood_group,
          phone: data.phone,
          whatsapp: data.whatsapp || '',
          is_available: data.is_available,
          last_donation_date: data.last_donation_date || '',
          health_conditions: data.health_conditions?.join(', ') || '',
        })

        // Check for recent donation warning
        if (data.last_donation_date) {
          const lastDonation = new Date(data.last_donation_date)
          const now = new Date()
          const daysSince = (now.getTime() - lastDonation.getTime()) / (1000 * 60 * 60 * 24)
          if (daysSince < MIN_DONATION_GAP_DAYS) {
            setShowWarning(true)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching existing donor:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExistingDonor()
  }, [userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.blood_group) {
      toast.error('Blood group is required')
      return
    }
    if (!formData.phone.trim()) {
      toast.error('Phone number is required')
      return
    }

    setSubmitting(true)

    try {
      const healthConditionsArray = formData.health_conditions
        .split(',')
        .map(c => c.trim())
        .filter(c => c.length > 0)

      const donorData = {
        user_id: userId,
        blood_group: formData.blood_group,
        phone: formData.phone,
        whatsapp: formData.whatsapp || null,
        is_available: formData.is_available,
        last_donation_date: formData.last_donation_date || null,
        health_conditions: healthConditionsArray.length > 0 ? healthConditionsArray : null,
        latitude: userLocation?.[0] || null,
        longitude: userLocation?.[1] || null,
        total_donations: existingDonor?.total_donations || 0,
      }

      if (existingDonor) {
        // Update existing record
        const { error } = await supabase
          .from('blood_donors')
          .update(donorData)
          .eq('id', existingDonor.id)

        if (error) throw error
        toast.success('🩸 Donor profile updated successfully!')
      } else {
        // Insert new record
        const { error } = await supabase
          .from('blood_donors')
          .insert(donorData)

        if (error) throw error
        toast.success('🩸 Thank you! You\'re now registered as a blood donor.')
      }

      fetchExistingDonor()
    } catch (error) {
      console.error('Error saving donor registration:', error)
      toast.error('Failed to save donor registration. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Warning Banner */}
      {showWarning && (
        <GlassCard className="bg-amber-500/10 border-amber-500/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-200 mb-1">Recent Donation Detected</h4>
              <p className="text-sm text-amber-300/80">
                It's recommended to wait at least {MIN_DONATION_GAP_DAYS} days between donations for your health. 
                You can still register, but please consult with a healthcare professional before donating again.
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Registration Form */}
      <GlassCard>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Droplets className="w-6 h-6 text-rose-500" />
            <h2 className="text-xl font-bold text-slate-50">
              {existingDonor ? 'Update Donor Profile' : 'Register as Blood Donor'}
            </h2>
          </div>
          {existingDonor && (
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchExistingDonor}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Blood Group"
              placeholder="Select your blood group"
              options={BLOOD_GROUPS.map(group => ({ value: group, label: group }))}
              value={formData.blood_group}
              onChange={(e) => setFormData({ ...formData, blood_group: e.target.value as BloodGroup })}
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="Your contact number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          <Input
            label="WhatsApp Number"
            type="tel"
            placeholder="WhatsApp number (optional)"
            value={formData.whatsapp}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
          />

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
            <div>
              <label className="text-sm font-medium text-slate-200">Availability Status</label>
              <p className="text-xs text-slate-400 mt-1">
                Turn off if you're temporarily unavailable
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, is_available: !formData.is_available })}
              className={`w-12 h-6 rounded-full transition-colors ${
                formData.is_available ? 'bg-emerald-500' : 'bg-slate-600'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                formData.is_available ? 'translate-x-6' : 'translate-x-0.5'
              } mt-0.5`} />
            </button>
          </div>

          <Input
            label="Last Donation Date"
            type="date"
            value={formData.last_donation_date}
            onChange={(e) => setFormData({ ...formData, last_donation_date: e.target.value })}
          />

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">
              Health Conditions (Optional)
            </label>
            <textarea
              placeholder="Any health conditions we should know about? (comma-separated)"
              value={formData.health_conditions}
              onChange={(e) => setFormData({ ...formData, health_conditions: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-50 placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none"
              rows={3}
            />
            <p className="text-xs text-slate-500 mt-1">
              This information helps ensure safe donations for everyone
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={submitting}
            icon={existingDonor ? CheckCircle : Droplets}
          >
            {existingDonor ? 'Update Profile' : 'Register as Donor'}
          </Button>
        </form>
      </GlassCard>

      {/* Confirmation Card */}
      {existingDonor && (
        <GlassCard className="bg-emerald-500/10 border-emerald-500/30">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-emerald-200 mb-1">Registration Active</h4>
              <div className="text-sm text-emerald-300/80 space-y-1">
                <p>Blood Group: <span className="font-medium">{existingDonor.blood_group}</span></p>
                <p>Total Donations: <span className="font-medium">{existingDonor.total_donations}</span></p>
                <p>Status: <span className="font-medium">{existingDonor.is_available ? 'Available' : 'Unavailable'}</span></p>
              </div>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  )
}
