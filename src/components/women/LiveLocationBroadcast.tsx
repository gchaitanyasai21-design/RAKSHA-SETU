'use client'

import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { TrustedContact } from '@/types'
import toast from 'react-hot-toast'

interface LocationPoint {
  lat: number
  lng: number
  timestamp: number
}

interface LiveLocationBroadcastProps {
  userId: string
  userLocation: [number, number] | null
  trustedContacts: TrustedContact[]
}

export const LiveLocationBroadcast: React.FC<LiveLocationBroadcastProps> = ({
  userId,
  userLocation,
  trustedContacts,
}) => {
  const [isBroadcasting, setIsBroadcasting] = useState(false)
  const [broadcastStartTime, setBroadcastStartTime] = useState<number>(0)
  const [timeRemaining, setTimeRemaining] = useState(1800) // 30 minutes in seconds
  const [locationHistory, setLocationHistory] = useState<LocationPoint[]>([])

  const broadcastIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const currentLocationRef = useRef<[number, number] | null>(userLocation)

  // Update current location ref when prop changes
  useEffect(() => {
    currentLocationRef.current = userLocation
  }, [userLocation])

  // Start broadcast
  const startBroadcast = async () => {
    if (!userLocation || !userId) {
      toast.error('Location not available')
      return
    }

    try {
      setIsBroadcasting(true)
      setBroadcastStartTime(Date.now())
      setTimeRemaining(1800)
      setLocationHistory([
        {
          lat: userLocation[0],
          lng: userLocation[1],
          timestamp: Date.now(),
        },
      ])

      // Create safety alert for broadcast
      await supabase.from('safety_alerts').insert({
        user_id: userId,
        alert_type: 'live_location_broadcast',
        latitude: userLocation[0],
        longitude: userLocation[1],
        status: 'active',
        contacts_notified: trustedContacts.map(c => c.phone),
        description: 'Live location broadcast started',
      })

      // Start location broadcast interval (every 10 seconds)
      broadcastIntervalRef.current = setInterval(async () => {
        const currentLocation = currentLocationRef.current
        if (currentLocation) {
          try {
            // Update safety alert with new location
            await supabase
              .from('safety_alerts')
              .update({
                latitude: currentLocation[0],
                longitude: currentLocation[1],
              })
              .eq('user_id', userId)
              .eq('alert_type', 'live_location_broadcast')
              .eq('status', 'active')
              .order('created_at', { ascending: false })
              .limit(1)

            // Add to location history
            setLocationHistory((prev) => [
              ...prev,
              {
                lat: currentLocation[0],
                lng: currentLocation[1],
                timestamp: Date.now(),
              },
            ])

            // Store in localStorage
            localStorage.setItem(
              `raksha_live_broadcast_${userId}`,
              JSON.stringify({
                userId,
                location: currentLocation,
                timestamp: Date.now(),
                contacts: trustedContacts.map(c => c.phone),
              })
            )
          } catch (error) {
            console.error('Error broadcasting location:', error)
          }
        }
      }, 10000)

      // Start countdown
      countdownIntervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            stopBroadcast()
            return 0
          }
          return prev - 1
        })
      }, 1000)

      toast.success('🔴 Live location broadcast started')
    } catch (error) {
      console.error('Error starting broadcast:', error)
      toast.error('Failed to start broadcast')
      setIsBroadcasting(false)
    }
  }

  // Stop broadcast
  const stopBroadcast = async () => {
    try {
      // Clear intervals
      if (broadcastIntervalRef.current) {
        clearInterval(broadcastIntervalRef.current)
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current)
      }

      // Update safety alert status
      await supabase
        .from('safety_alerts')
        .update({ status: 'resolved' })
        .eq('user_id', userId)
        .eq('alert_type', 'live_location_broadcast')
        .eq('status', 'active')

      // Clear localStorage
      localStorage.removeItem(`raksha_live_broadcast_${userId}`)

      setIsBroadcasting(false)
      setTimeRemaining(1800)
      setLocationHistory([])

      toast.success('Live broadcast ended')
    } catch (error) {
      console.error('Error stopping broadcast:', error)
      setIsBroadcasting(false)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (broadcastIntervalRef.current) {
        clearInterval(broadcastIntervalRef.current)
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current)
      }
    }
  }, [userId])

  // Format time remaining
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Format start time
  const formatStartTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          📍 Live Location Broadcast
        </h3>
        {/* Toggle */}
        <button
          onClick={isBroadcasting ? stopBroadcast : startBroadcast}
          className={`relative w-14 h-8 rounded-full transition-colors ${
            isBroadcasting ? 'bg-red-600' : 'bg-slate-600'
          }`}
        >
          <div
            className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
              isBroadcasting ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Status */}
      {isBroadcasting ? (
        <div className="space-y-4">
          {/* Live Badge */}
          <div className="flex items-center gap-2 bg-red-900/30 border border-red-500/30 rounded-lg p-3">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-400 font-bold">🔴 LIVE</span>
          </div>

          {/* Broadcast Info */}
          <div className="space-y-2 text-sm">
            <p className="text-slate-300">
              Broadcasting to <span className="text-white font-bold">{trustedContacts.length}</span> contacts
            </p>
            <p className="text-slate-300">
              Time remaining: <span className="text-white font-bold">{formatTime(timeRemaining)}</span>
            </p>
            <p className="text-slate-300">
              Started at: <span className="text-white font-bold">{formatStartTime(broadcastStartTime)}</span>
            </p>
          </div>

          {/* Contact List */}
          <div className="space-y-2">
            <p className="text-slate-400 text-sm">Receiving contacts:</p>
            {trustedContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center gap-2 bg-white/5 rounded-lg p-2"
              >
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {contact.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{contact.name}</p>
                  <p className="text-slate-400 text-xs">{contact.phone}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Mini Map Preview */}
          {userLocation && locationHistory.length > 0 && (
            <div className="bg-slate-900 rounded-lg p-3">
              <div className="aspect-video bg-slate-800 rounded flex items-center justify-center relative overflow-hidden">
                {/* Simple trail visualization */}
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  {locationHistory.map((point, index) => {
                    const x = 50 + (point.lng - userLocation[1]) * 1000
                    const y = 50 - (point.lat - userLocation[0]) * 1000
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r={index === locationHistory.length - 1 ? 3 : 2}
                        fill={index === locationHistory.length - 1 ? '#22C55E' : '#3B82F6'}
                        opacity={0.3 + (index / locationHistory.length) * 0.7}
                      />
                    )
                  })}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />
                </div>
              </div>
              <p className="text-slate-400 text-xs text-center mt-2">Location trail</p>
            </div>
          )}

          {/* Stop Button */}
          <button
            onClick={stopBroadcast}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition-colors"
          >
            Stop Broadcast
          </button>
        </div>
      ) : (
        <div className="text-center py-4">
          <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">📍</span>
          </div>
          <p className="text-slate-400 text-sm mb-3">
            Start sharing your live location with trusted contacts
          </p>
          <button
            onClick={startBroadcast}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors"
          >
            Start Live Broadcast
          </button>
        </div>
      )}
    </div>
  )
}
