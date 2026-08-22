'use client'

import { useAuth } from '@/hooks/useAuth'
import { useGeolocation } from '@/hooks/useGeolocation'
import { BackButton } from '@/components/ui/BackButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { FireAlertForm } from '@/components/fire/FireAlertForm'
import { FireStationFinder } from '@/components/fire/FireStationFinder'
import { SafetyGuidelines } from '@/components/fire/SafetyGuidelines'
import { EvacuationPath } from '@/components/fire/EvacuationPath'
import { Flame, Phone, AlertTriangle } from 'lucide-react'

export default function FirePage() {
  const { user, loading: authLoading } = useAuth()
  const { location, loading: locationLoading } = useGeolocation()

  if (authLoading || locationLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <BackButton />
          <div className="mt-4">
            <h1 className="text-3xl font-bold text-slate-50 flex items-center gap-3">
              <Flame className="w-8 h-8 text-orange-500" />
              Fire Emergency
            </h1>
            <p className="text-slate-400 mt-2">
              Report fires, find stations, and learn evacuation procedures
            </p>
          </div>
        </div>

        {/* Fire Alert Form */}
        <div className="mb-8">
          <FireAlertForm
            userId={user.id}
            userLocation={location ? [location.lat, location.lng] : null}
            onAlertCreated={() => {
              // Optional: refresh other components if needed
            }}
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Left Column */}
          <div className="space-y-6">
            <FireStationFinder userLocation={location ? [location.lat, location.lng] : null} />
            <EvacuationPath />
          </div>

          {/* Right Column */}
          <div>
            <SafetyGuidelines />
          </div>
        </div>

        {/* Important Banner */}
        <GlassCard className="bg-red-600/20 border-red-500/30">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-500/30 flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6 text-red-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-red-200 mb-2">
                Important: Call 101 Immediately
              </h3>
              <p className="text-sm text-red-300/80">
                In case of fire, call 101 (Fire Department) immediately. Do not attempt to fight the fire yourself 
                unless it is very small and you have proper training. Your safety is the top priority.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Additional Safety Information */}
        <GlassCard className="mt-6 bg-amber-500/10 border-amber-500/30">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-200 mb-1">False Report Warning</h4>
              <p className="text-sm text-amber-300/80">
                Submitting false fire reports is a criminal offense and can result in legal consequences. 
                It also diverts emergency resources from real emergencies, potentially putting lives at risk.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
