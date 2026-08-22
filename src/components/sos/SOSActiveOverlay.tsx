'use client'

import { Button } from '@/components/ui/Button'
import { Ambulance, Clock, Phone, X } from 'lucide-react'

interface AmbulanceInfo {
  vehicleNumber: string
  driverName: string
  driverPhone: string
  eta?: number
}

interface SOSActiveOverlayProps {
  isActive: boolean
  onCancel: () => void
  ambulanceInfo?: AmbulanceInfo
  eta?: number
}

export const SOSActiveOverlay: React.FC<SOSActiveOverlayProps> = ({
  isActive,
  onCancel,
  ambulanceInfo,
  eta,
}) => {
  if (!isActive) return null

  const formatETA = (seconds: number) => {
    if (seconds < 60) return `${Math.floor(seconds)}s`
    return `${Math.floor(seconds / 60)}m ${Math.floor(seconds % 60)}s`
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-xl flex items-center justify-center">
      {/* Pulsing background */}
      <div className="absolute inset-0 bg-red-600/10 animate-pulse" />
      
      <div className="relative z-10 max-w-md w-full mx-4">
        <div className="bg-slate-900/95 border border-red-500/30 rounded-2xl p-8 text-center">
          {/* Large pulsing SOS */}
          <div className="relative mx-auto mb-6">
            <div className="w-32 h-32 rounded-full bg-red-600/20 border-4 border-red-500 flex items-center justify-center animate-pulse">
              <div className="text-4xl font-bold text-red-400">SOS</div>
            </div>
            <div className="absolute inset-0 rounded-full bg-red-600/30 animate-ping" />
          </div>

          {/* Status text */}
          <h2 className="text-3xl font-bold text-red-400 mb-2">
            EMERGENCY SOS ACTIVE
          </h2>
          <p className="text-lg text-slate-300 mb-6">
            Help is on the way
          </p>

          {/* Ambulance Info */}
          {ambulanceInfo && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Ambulance className="w-5 h-5 text-emerald-400" />
                <span className="font-semibold text-emerald-300">Ambulance Dispatched</span>
              </div>
              <div className="space-y-2 text-sm text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Vehicle:</span>
                  <span className="font-medium">{ambulanceInfo.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Driver:</span>
                  <span className="font-medium">{ambulanceInfo.driverName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Contact:</span>
                  <span className="font-medium">{ambulanceInfo.driverPhone}</span>
                </div>
                {(eta || ambulanceInfo.eta) && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">ETA:</span>
                    <span className="font-medium text-emerald-400 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatETA(eta || ambulanceInfo.eta!)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Emergency Numbers */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <a
              href="tel:101"
              className="flex items-center justify-center gap-2 bg-red-600/20 border border-red-500/30 rounded-xl p-3 hover:bg-red-600/30 transition-colors"
            >
              <Phone className="w-5 h-5 text-red-400" />
              <span className="text-sm font-medium text-red-300">101</span>
            </a>
            <a
              href="tel:108"
              className="flex items-center justify-center gap-2 bg-amber-600/20 border border-amber-500/30 rounded-xl p-3 hover:bg-amber-600/30 transition-colors"
            >
              <Ambulance className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-medium text-amber-300">108</span>
            </a>
          </div>

          {/* Instructions */}
          <div className="bg-slate-800/50 rounded-xl p-4 mb-6 text-left">
            <h3 className="font-semibold text-slate-200 mb-2 text-sm">While you wait:</h3>
            <ul className="space-y-1 text-xs text-slate-400">
              <li>• Stay calm and try to breathe slowly</li>
              <li>• If possible, move to a safe location</li>
              <li>• Keep your phone nearby and charged</li>
              <li>• Follow any instructions from emergency services</li>
              <li>• Don't hang up if you're on the phone with emergency services</li>
            </ul>
          </div>

          {/* Cancel Button */}
          <Button
            variant="danger"
            fullWidth
            size="lg"
            icon={X}
            onClick={onCancel}
          >
            Cancel Emergency
          </Button>

          <p className="text-xs text-slate-500 mt-4">
            Only cancel if the emergency has been resolved or was a mistake
          </p>
        </div>
      </div>
    </div>
  )
}
