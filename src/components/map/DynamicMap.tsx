'use client'

import React, { useState, useEffect } from 'react'
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '@/lib/constants'

interface Hospital {
  id: string
  name: string
  latitude: number
  longitude: number
  beds_available: number
  has_icu: boolean
  has_blood_bank: boolean
  trauma_level: number | null
}

interface TrafficSignal {
  id: string
  name: string
  latitude: number
  longitude: number
  state: 'red' | 'yellow' | 'green'
  is_crossed: boolean
}

interface DynamicMapProps {
  center?: [number, number]
  zoom?: number
  userLocation?: [number, number] | null
  ambulanceLocation?: [number, number] | null
  hospitals?: Hospital[]
  signals?: TrafficSignal[]
  routePoints?: [number, number][]
  onHospitalSelect?: (hospitalId: string) => void
  selectedHospitalId?: string | null
  className?: string
}

export const DynamicMap: React.FC<DynamicMapProps> = ({
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  userLocation = null,
  ambulanceLocation = null,
  hospitals = [],
  signals = [],
  routePoints = [],
  onHospitalSelect,
  selectedHospitalId = null,
  className = '',
}) => {
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    setMapLoaded(true)
  }, [])

  const mapCenter = userLocation || center

  if (!mapLoaded) {
    return (
      <div className={`bg-slate-800 flex items-center justify-center ${className}`}>
        <div className="text-white/60">Loading map...</div>
      </div>
    )
  }

  return (
    <div className={`relative bg-slate-800 ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🗺️</div>
          <p className="text-white/60">
            Map View
            <br />
            <span className="text-sm opacity-60">
              Center: {mapCenter[0].toFixed(4)}, {mapCenter[1].toFixed(4)}
            </span>
          </p>
        </div>
      </div>

      {userLocation && (
        <div
          className="absolute w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-lg"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
          title="Your Location"
        >
          <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-50" />
        </div>
      )}

      {ambulanceLocation && (
        <div
          className="absolute w-8 h-8 bg-white rounded-full border-4 border-green-500 shadow-lg flex items-center justify-center text-lg"
          style={{
            left: '45%',
            top: '45%',
            transform: 'translate(-50%, -50%)',
          }}
          title="Ambulance"
        >
          🚑
        </div>
      )}

      {hospitals.map((hospital, index) => {
        const isSelected = hospital.id === selectedHospitalId
        const positions = [
          { left: '20%', top: '30%' },
          { left: '70%', top: '40%' },
          { left: '30%', top: '70%' },
          { left: '80%', top: '60%' },
        ]
        const pos = positions[index % positions.length]

        return (
          <div
            key={hospital.id}
            onClick={() => onHospitalSelect?.(hospital.id)}
            className={`absolute w-8 h-8 rounded-full border-2 shadow-lg flex items-center justify-center text-sm cursor-pointer transition-all hover:scale-110 ${
              isSelected
                ? 'bg-green-500 border-white ring-4 ring-green-500/50'
                : 'bg-white border-red-500'
            }`}
            style={pos}
            title={hospital.name}
          >
            🏥
          </div>
        )
      })}

      {signals.map((signal, index) => {
        const positions = [
          { left: '25%', top: '25%' },
          { left: '60%', top: '35%' },
          { left: '40%', top: '55%' },
          { left: '75%', top: '50%' },
          { left: '55%', top: '75%' },
        ]
        const pos = positions[index % positions.length]

        const signalColor =
          signal.state === 'green'
            ? 'bg-green-500'
            : signal.state === 'yellow'
            ? 'bg-yellow-500'
            : 'bg-red-500'

        return (
          <div
            key={signal.id}
            className={`absolute w-6 h-6 rounded-full border-2 shadow-lg flex items-center justify-center text-xs ${
              signal.is_crossed ? 'opacity-30' : ''
            } ${signalColor} border-white`}
            style={pos}
            title={`${signal.name} - ${signal.state.toUpperCase()}`}
          >
            🚦
          </div>
        )
      })}

      {routePoints.length > 0 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <polyline
            points="50,50 45,45"
            fill="none"
            stroke="#22c55e"
            strokeWidth="3"
            strokeDasharray="8,4"
            className="animate-pulse"
          />
        </svg>
      )}

      <div className="absolute bottom-4 left-4 bg-white/10 backdrop-blur-xl rounded-lg p-3 border border-white/20">
        <div className="flex items-center gap-4 text-xs text-white/80">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span>You</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span>Ambulance</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-white border-2 border-red-500 rounded-full" />
            <span>Hospital</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span>Signal</span>
          </div>
        </div>
      </div>
    </div>
  )
}
