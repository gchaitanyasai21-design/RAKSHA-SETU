'use client'

import { useState } from 'react'
import { Flame, Phone, MapPin, AlertTriangle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { haversineDistance } from '@/lib/utils'
import toast from 'react-hot-toast'

interface FireAlertFormProps {
  userId: string
  userLocation: [number, number] | null
  onAlertCreated: () => void
}

export const FireAlertForm: React.FC<FireAlertFormProps> = ({ userId, userLocation, onAlertCreated }) => {
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [manualLocation, setManualLocation] = useState({
    latitude: '',
    longitude: '',
  })
  const [formData, setFormData] = useState({
    building_type: '',
    floor_count: '',
    estimated_people: '',
    description: '',
  })

  const buildingTypes = [
    { value: 'residential', label: 'Residential' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'public', label: 'Public Building' },
    { value: 'other', label: 'Other' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.building_type) {
      toast.error('Building type is required')
      return
    }
    if (!confirmed) {
      toast.error('Please confirm there is a fire emergency')
      return
    }

    setSubmitting(true)

    try {
      // Insert fire alert
      const { data: alertData, error: alertError } = await supabase
        .from('fire_alerts')
        .insert({
          reporter_id: userId,
          building_type: formData.building_type,
          floor_count: formData.floor_count ? parseInt(formData.floor_count) : null,
          estimated_people: formData.estimated_people ? parseInt(formData.estimated_people) : null,
          description: formData.description || null,
          latitude: userLocation?.[0] || (manualLocation.latitude ? parseFloat(manualLocation.latitude) : null),
          longitude: userLocation?.[1] || (manualLocation.longitude ? parseFloat(manualLocation.longitude) : null),
          status: 'active',
        })
        .select()
        .single()

      if (alertError) throw alertError

      // Auto-assign nearest fire station
      const { data: fireStations } = await supabase
        .from('fire_stations')
        .select('*')
        .eq('is_active', true)

      if (fireStations && fireStations.length > 0 && userLocation) {
        let nearestStation = fireStations[0]
        let minDistance = Infinity

        for (const station of fireStations) {
          const distance = haversineDistance(
            userLocation[0],
            userLocation[1],
            station.latitude,
            station.longitude
          )
          if (distance < minDistance) {
            minDistance = distance
            nearestStation = station
          }
        }

        await supabase
          .from('fire_alerts')
          .update({ assigned_station_id: nearestStation.id })
          .eq('id', alertData.id)
      }

      toast.success('🔥 Fire alert submitted! Fire department notified.')
      onAlertCreated()

      // Reset form
      setFormData({
        building_type: '',
        floor_count: '',
        estimated_people: '',
        description: '',
      })
      setManualLocation({
        latitude: '',
        longitude: '',
      })
      setConfirmed(false)
    } catch (error) {
      console.error('Error submitting fire alert:', error)
      toast.error('Failed to submit fire alert. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <GlassCard className="border-orange-500/30">
        <div className="flex items-center gap-3 mb-6">
          <Flame className="w-6 h-6 text-orange-500" />
          <h2 className="text-xl font-bold text-slate-50">Report Fire Emergency</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Building Type"
            placeholder="Select building type"
            options={buildingTypes}
            value={formData.building_type}
            onChange={(e) => setFormData({ ...formData, building_type: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Number of Floors"
              type="number"
              placeholder="Total floors (optional)"
              value={formData.floor_count}
              onChange={(e) => setFormData({ ...formData, floor_count: e.target.value })}
            />

            <Input
              label="Estimated People Inside"
              type="number"
              placeholder="Approximate count (optional)"
              value={formData.estimated_people}
              onChange={(e) => setFormData({ ...formData, estimated_people: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Fire Description</label>
            <textarea
              placeholder="What is burning? Which floor/area? (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-50 placeholder:text-slate-500 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all resize-none"
              rows={3}
            />
          </div>

          {/* Location Capture */}
          <div className={`p-4 rounded-xl border ${
            userLocation 
              ? 'bg-emerald-500/10 border-emerald-500/30' 
              : 'bg-amber-500/10 border-amber-500/30'
          }`}>
            <div className="flex items-center gap-3">
              <MapPin className={`w-5 h-5 ${userLocation ? 'text-emerald-400' : 'text-amber-400'}`} />
              <div>
                <p className="font-medium text-slate-200">
                  {userLocation ? 'Location Captured' : 'Location Not Available'}
                </p>
                <p className="text-xs text-slate-400">
                  {userLocation 
                    ? `GPS: ${userLocation[0].toFixed(4)}, ${userLocation[1].toFixed(4)}`
                    : 'Enable GPS for automatic location capture'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Manual Location Inputs (if GPS not available) */}
          {!userLocation && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Latitude"
                type="number"
                step="0.0001"
                placeholder="Enter latitude"
                value={manualLocation.latitude}
                onChange={(e) => setManualLocation({ ...manualLocation, latitude: e.target.value })}
              />
              <Input
                label="Longitude"
                type="number"
                step="0.0001"
                placeholder="Enter longitude"
                value={manualLocation.longitude}
                onChange={(e) => setManualLocation({ ...manualLocation, longitude: e.target.value })}
              />
            </div>
          )}

          {/* Confirmation Checkbox */}
          <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
            <input
              type="checkbox"
              id="confirm-fire"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-red-500 text-red-500 focus:ring-red-500"
            />
            <label htmlFor="confirm-fire" className="text-sm text-red-200">
              <span className="font-medium">⚠️ I confirm there is a fire emergency</span>
              <p className="text-red-300/80 mt-1">
                False reports can lead to legal consequences and delay real emergency responses.
              </p>
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={submitting}
            icon={Flame}
            className="bg-orange-600 hover:bg-orange-700"
          >
            Submit Fire Alert
          </Button>
        </form>
      </GlassCard>

      {/* Emergency Call Button */}
      <GlassCard className="bg-red-600/20 border-red-500/30">
        <a
          href="tel:101"
          className="block"
        >
          <Button
            variant="primary"
            fullWidth
            size="lg"
            icon={Phone}
            className="bg-red-600 hover:bg-red-700"
          >
            📞 CALL 101 NOW
          </Button>
        </a>
        <p className="text-center text-sm text-red-300 mt-3">
          Your alert has been sent to the nearest fire station
        </p>
      </GlassCard>
    </div>
  )
}
