'use client'

import React from 'react'
import { Phone, MapPin, Bed, Droplets, Activity } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Hospital } from '@/types'
import { haversineDistance, formatDistance } from '@/lib/utils'

interface RightPanelProps {
  hospitals: Hospital[]
  selectedHospitalId: string | null
  userLocation: [number, number] | null
  onSelectHospital: (id: string) => void
}

export const RightPanel: React.FC<RightPanelProps> = ({
  hospitals,
  selectedHospitalId,
  userLocation,
  onSelectHospital,
}) => {
  const sortedHospitals = [...hospitals].sort((a, b) => {
    if (!userLocation) return 0
    const distA = haversineDistance(
      userLocation[0],
      userLocation[1],
      a.latitude,
      a.longitude
    )
    const distB = haversineDistance(
      userLocation[0],
      userLocation[1],
      b.latitude,
      b.longitude
    )
    return distA - distB
  })

  const getDistanceColor = (distance: number) => {
    if (distance < 3000) return 'success'
    if (distance < 5000) return 'warning'
    return 'danger'
  }

  const getBedsColor = (beds: number) => {
    if (beds > 10) return 'success'
    if (beds > 0) return 'warning'
    return 'danger'
  }

  if (!userLocation) {
    return (
      <div className="w-full md:w-80 bg-white/5 md:border-l md:border-white/10 flex flex-col overflow-y-auto max-h-screen">
        <div className="p-4">
          <GlassCard className="p-6 text-center">
            <MapPin className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <p className="text-white/60">Getting your location...</p>
          </GlassCard>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full md:w-80 bg-white/5 md:border-l md:border-white/10 flex flex-col overflow-y-auto max-h-screen">
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏥</span>
            <h3 className="text-lg font-semibold text-white">Nearby Hospitals</h3>
          </div>
          <Badge variant="info" size="sm">
            {hospitals.length}
          </Badge>
        </div>

        <div className="space-y-3">
          {sortedHospitals.map((hospital) => {
            const distance = haversineDistance(
              userLocation[0],
              userLocation[1],
              hospital.latitude,
              hospital.longitude
            )
            const isSelected = hospital.id === selectedHospitalId

            return (
              <GlassCard
                key={hospital.id}
                hover
                className={`p-4 ${isSelected ? 'border-green-500/50 bg-green-500/10' : ''}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-white font-semibold">{hospital.name}</h4>
                    {isSelected && (
                      <Badge variant="success" size="sm">
                        ✓ Selected
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-400" />
                    <Badge
                      variant={getDistanceColor(distance) as any}
                      size="sm"
                    >
                      {formatDistance(distance)}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <Bed className="w-4 h-4 text-purple-400" />
                    <span className="text-white/80 text-sm">
                      {hospital.beds_available} beds available
                    </span>
                    <Badge
                      variant={getBedsColor(hospital.beds_available) as any}
                      size="sm"
                    >
                      {hospital.beds_available > 10 ? 'Available' : hospital.beds_available > 0 ? 'Limited' : 'Full'}
                    </Badge>
                  </div>

                  {hospital.trauma_level && (
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-red-400" />
                      <Badge variant="danger" size="sm">
                        Level {hospital.trauma_level} Trauma
                      </Badge>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {hospital.has_icu && (
                      <Badge variant="success" size="sm">
                        ICU
                      </Badge>
                    )}
                    {hospital.has_blood_bank && (
                      <Badge variant="danger" size="sm">
                        <Droplets className="w-3 h-3 mr-1" />
                        Blood Bank
                      </Badge>
                    )}
                  </div>

                  <a
                    href={`tel:${hospital.phone}`}
                    className="flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors text-sm"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{hospital.phone}</span>
                  </a>

                  <Button
                    onClick={() => onSelectHospital(hospital.id)}
                    variant={isSelected ? 'success' : 'primary'}
                    size="sm"
                    fullWidth
                  >
                    {isSelected ? 'Selected' : 'Select Hospital'}
                  </Button>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </div>
    </div>
  )
}
