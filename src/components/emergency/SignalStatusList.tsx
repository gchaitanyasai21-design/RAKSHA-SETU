'use client'

import React from 'react'
import { TrafficSignal } from '@/types'
import { GlassCard } from '@/components/ui/GlassCard'
import { haversineDistance, formatDistance } from '@/lib/utils'

interface SignalStatusListProps {
  signals: TrafficSignal[]
  ambulancePosition: [number, number] | null
}

export const SignalStatusList: React.FC<SignalStatusListProps> = ({
  signals,
  ambulancePosition,
}) => {
  const sortedSignals = [...signals].sort((a, b) => {
    if (!ambulancePosition) return 0
    const distA = haversineDistance(
      ambulancePosition[0],
      ambulancePosition[1],
      a.latitude,
      a.longitude
    )
    const distB = haversineDistance(
      ambulancePosition[0],
      ambulancePosition[1],
      b.latitude,
      b.longitude
    )
    return distA - distB
  })

  const clearedCount = signals.filter((s) => s.state === 'green').length
  const crossedCount = signals.filter((s) => s.is_crossed).length

  const getSignalStateDisplay = (signal: TrafficSignal) => {
    if (signal.is_crossed) {
      return {
        color: 'bg-gray-500',
        textColor: 'text-gray-400',
        text: 'PASSED',
        strikethrough: true,
        glow: false,
      }
    }

    if (signal.state === 'green') {
      return {
        color: 'bg-green-500',
        textColor: 'text-green-400',
        text: 'CLEAR',
        strikethrough: false,
        glow: true,
      }
    }

    return {
      color: 'bg-red-500',
      textColor: 'text-red-400',
      text: 'WAITING',
      strikethrough: false,
      glow: false,
    }
  }

  return (
    <GlassCard className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚦</span>
          <h3 className="text-lg font-semibold text-white">Traffic Corridor</h3>
        </div>
        <span className="text-white/60 text-sm">Signals clear one-by-one</span>
      </div>

      <div className="mb-3 text-sm text-white/60">
        {clearedCount} of {signals.length} signals cleared
      </div>

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {sortedSignals.map((signal) => {
          const stateDisplay = getSignalStateDisplay(signal)
          const distance = ambulancePosition
            ? haversineDistance(
                ambulancePosition[0],
                ambulancePosition[1],
                signal.latitude,
                signal.longitude
              )
            : null

          return (
            <div
              key={signal.id}
              className={`flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 ${
                stateDisplay.glow ? 'shadow-lg shadow-green-500/20' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${stateDisplay.color} ${
                    stateDisplay.glow ? 'animate-pulse' : ''
                  }`}
                />
                <div>
                  <p
                    className={`text-white font-medium ${
                      stateDisplay.strikethrough ? 'line-through opacity-50' : ''
                    }`}
                  >
                    {signal.name}
                  </p>
                  {distance !== null && (
                    <p className="text-white/50 text-xs">
                      {formatDistance(distance)} away
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`text-xs font-medium ${stateDisplay.textColor} ${
                  stateDisplay.glow ? 'animate-pulse' : ''
                }`}
              >
                {stateDisplay.text}
              </span>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}
