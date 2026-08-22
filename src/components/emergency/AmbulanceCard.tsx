'use client'

import React from 'react'
import { Phone, Clock, Navigation, User, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { Ambulance } from '@/types'

interface AmbulanceCardProps {
  ambulance: Ambulance | null
  eta: number | null
  distance: string | null
}

export const AmbulanceCard: React.FC<AmbulanceCardProps> = ({
  ambulance,
  eta,
  distance,
}) => {
  if (!ambulance) {
    return (
      <GlassCard className="p-4 border-l-4 border-l-amber-500/50">
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
          <div>
            <h3 className="text-white font-semibold">Searching for ambulance...</h3>
            <p className="text-white/60 text-sm">Finding nearest available vehicle</p>
          </div>
        </div>
      </GlassCard>
    )
  }

  const getVehicleTypeBadge = (type: string) => {
    const badges: Record<string, { color: string; label: string }> = {
      basic: { color: 'info', label: 'Basic' },
      advanced: { color: 'warning', label: 'Advanced' },
      icu_mobile: { color: 'danger', label: 'ICU Mobile' },
    }
    return badges[type] || { color: 'default', label: type }
  }

  const vehicleBadge = getVehicleTypeBadge(ambulance.vehicle_type)

  return (
    <GlassCard className="p-4 border-l-4 border-l-green-500/50">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🚑</span>
        <h3 className="text-lg font-semibold text-white">Assigned Ambulance</h3>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-white/60 text-sm mb-1">Vehicle Number</p>
          <p className="text-white font-bold text-xl">{ambulance.vehicle_number}</p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={vehicleBadge.color as any} size="sm">
            {vehicleBadge.label}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-white/80">
          <User className="w-4 h-4" />
          <span>{ambulance.driver_name}</span>
        </div>

        <a
          href={`tel:${ambulance.driver_phone}`}
          className="flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors"
        >
          <Phone className="w-4 h-4" />
          <span>{ambulance.driver_phone}</span>
        </a>

        {eta !== null && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-white font-bold">{eta} minutes</span>
          </div>
        )}

        {distance && (
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-400" />
            <span className="text-white/80">{distance}</span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-400 font-medium">En Route</span>
        </div>
      </div>
    </GlassCard>
  )
}
