'use client'

import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { BackButton } from '@/components/ui/BackButton'
import { SOSHoldButton } from '@/components/ui/SOSHoldButton'
import { AITriageInput } from './AITriageInput'
import { AmbulanceCard } from './AmbulanceCard'
import { SignalStatusList } from './SignalStatusList'
import { QuickActions } from './QuickActions'
import { Badge } from '@/components/ui/Badge'
import { Ambulance, TrafficSignal, TriageResult } from '@/types'

interface LeftPanelProps {
  userLocation: [number, number] | null
  ambulance: Ambulance | null
  signals: TrafficSignal[]
  triageResult: TriageResult | null
  emergencyActive: boolean
  eta: number | null
  distance: string | null
  ambulancePosition: [number, number] | null
  onActivate: () => void
  onTriageResult: (result: TriageResult) => void
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  userLocation,
  ambulance,
  signals,
  triageResult,
  emergencyActive,
  eta,
  distance,
  ambulancePosition,
  onActivate,
  onTriageResult,
}) => {
  return (
    <div className="w-full md:w-80 bg-white/5 md:border-r md:border-white/10 flex flex-col overflow-y-auto max-h-screen">
      <div className="p-4 space-y-4">
        <BackButton href="/home" />

        {emergencyActive && (
          <Badge variant="danger" size="lg" pulse className="w-full justify-center">
            EMERGENCY ACTIVE
          </Badge>
        )}

        <div className="flex justify-center">
          <SOSHoldButton onActivate={onActivate} disabled={emergencyActive} />
        </div>

        <AITriageInput onTriageResult={onTriageResult} />

        {emergencyActive && (
          <>
            <AmbulanceCard ambulance={ambulance} eta={eta} distance={distance} />
            <SignalStatusList signals={signals} ambulancePosition={ambulancePosition} />
          </>
        )}

        <QuickActions />
      </div>
    </div>
  )
}
