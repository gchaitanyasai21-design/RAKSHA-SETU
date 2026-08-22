'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useGeolocation } from '@/hooks/useGeolocation'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { supabase } from '@/lib/supabase'
import { BigButtonGrid } from '@/components/elderly/BigButtonGrid'
import { MedicineTimeline } from '@/components/elderly/MedicineTimeline'
import { VoiceSOSIndicator } from '@/components/elderly/VoiceSOSIndicator'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export default function ElderlyPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { location } = useGeolocation()
  const { 
    isListening, 
    startListening, 
    stopListening, 
    isSupported,
    detectedKeyword 
  } = useSpeechRecognition()

  // Overlay states
  const [showMedicines, setShowMedicines] = useState(false)
  const [showDoctorInfo, setShowDoctorInfo] = useState(false)
  const [showFamilyContacts, setShowFamilyContacts] = useState(false)
  const [emergencyTriggered, setEmergencyTriggered] = useState(false)

  // Voice SOS states
  const [voiceSOSEnabled, setVoiceSOSEnabled] = useState(false)
  const [countdown, setCountdown] = useState(5)
  const [countdownInterval, setCountdownInterval] = useState<NodeJS.Timeout | null>(null)

  // Time display
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update time every minute
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date())
    }
    
    updateTime()
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [])

  // Voice SOS countdown logic
  useEffect(() => {
    if (detectedKeyword && voiceSOSEnabled) {
      setCountdown(5)
      
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval)
            triggerEmergency()
            return 0
          }
          return prev - 1
        })
      }, 1000)
      
      setCountdownInterval(interval)
    } else {
      if (countdownInterval) {
        clearInterval(countdownInterval)
        setCountdownInterval(null)
      }
      setCountdown(5)
    }

    return () => {
      if (countdownInterval) {
        clearInterval(countdownInterval)
      }
    }
  }, [detectedKeyword, voiceSOSEnabled])

  // Toggle voice SOS
  const toggleVoiceSOS = () => {
    if (voiceSOSEnabled) {
      stopListening()
      setVoiceSOSEnabled(false)
    } else {
      if (isSupported) {
        startListening()
        setVoiceSOSEnabled(true)
      } else {
        alert('Voice recognition is not supported in your browser')
      }
    }
  }

  // Cancel countdown
  const cancelCountdown = () => {
    if (countdownInterval) {
      clearInterval(countdownInterval)
      setCountdownInterval(null)
    }
    setCountdown(5)
  }

  // Trigger emergency
  const triggerEmergency = async () => {
    try {
      setEmergencyTriggered(true)
      
      // Create emergency in Supabase
      if (user && location) {
        await supabase.from('emergencies').insert({
          user_id: user.id,
          type: 'medical',
          severity: 'CRITICAL',
          status: 'active',
          latitude: location.lat,
          longitude: location.lng,
          description: 'Voice SOS triggered - Elderly care emergency',
          symptoms: ['Voice activated emergency'],
        })
      }
    } catch (error) {
      console.error('Error creating emergency:', error)
      setEmergencyTriggered(true)
    }
  }

  // Handle button clicks
  const handleEmergency = () => {
    triggerEmergency()
  }

  const handleMedicines = () => {
    setShowMedicines(true)
  }

  const handleDoctor = () => {
    setShowDoctorInfo(true)
  }

  const handleFamily = () => {
    setShowFamilyContacts(true)
  }

  // Format time for display
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })
  }

  // Format date for display
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  // Emergency overlay
  if (emergencyTriggered) {
    return (
      <div className="fixed inset-0 z-50 bg-red-900/95 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="text-center max-w-2xl">
          {/* Pulsing SOS */}
          <div className="text-9xl mb-8 animate-pulse">🚨</div>
          
          <h1 className="text-5xl font-bold text-white mb-6 animate-bounce">
            HELP IS ON THE WAY!
          </h1>
          
          <div className="space-y-4 mb-8">
            <p className="text-3xl text-white">
              Emergency services have been notified
            </p>
            <p className="text-3xl text-white">
              Your family has been alerted
            </p>
          </div>

          {/* Call 108 Button */}
          <a
            href="tel:108"
            className="inline-block min-h-[120px] min-w-[300px] bg-red-600 hover:bg-red-700 
                     text-white text-4xl font-bold rounded-3xl 
                     border-4 border-red-400 shadow-[0_0_50px_rgba(220,38,38,0.5)]
                     transition-all duration-200 hover:scale-105"
          >
            📞 CALL 108
          </a>

          <p className="text-xl text-red-200 mt-8">
            Stay calm. Help is coming.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Home Link - Small at top */}
      <div className="p-4">
        <button
          onClick={() => router.push('/home')}
          className="text-xl text-slate-400 hover:text-white transition-colors"
        >
          ← Home
        </button>
      </div>

      {/* Time and Date Display */}
      <div className="text-center mb-8 px-4">
        <div className="text-5xl md:text-6xl font-bold text-white mb-2">
          {formatTime(currentTime)}
        </div>
        <div className="text-xl md:text-2xl text-slate-400">
          {formatDate(currentTime)}
        </div>
      </div>

      {/* Main Content - Big Button Grid */}
      <div className="flex-grow flex items-center justify-center px-4 pb-24">
        <BigButtonGrid
          onEmergency={handleEmergency}
          onMedicines={handleMedicines}
          onDoctor={handleDoctor}
          onFamily={handleFamily}
        />
      </div>

      {/* Voice SOS Indicator */}
      <VoiceSOSIndicator
        isListening={isListening}
        onToggle={toggleVoiceSOS}
        detectedKeyword={detectedKeyword}
        countdown={countdown}
        onCancel={cancelCountdown}
      />

      {/* Medicine Timeline Overlay */}
      {user && (
        <MedicineTimeline
          userId={user.id}
          isOpen={showMedicines}
          onClose={() => setShowMedicines(false)}
        />
      )}

      {/* Doctor Info Overlay */}
      {showDoctorInfo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl max-w-lg w-full p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-white">👨‍⚕️ Your Doctor</h2>
              <button
                onClick={() => setShowDoctorInfo(false)}
                className="text-white hover:text-red-400 transition-colors text-4xl font-bold p-2"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-lg text-slate-400 mb-1">Doctor Name</p>
                <p className="text-2xl font-bold text-white">Dr. Ramesh Kumar</p>
              </div>

              <div>
                <p className="text-lg text-slate-400 mb-1">Specialty</p>
                <p className="text-2xl font-bold text-white">General Physician</p>
              </div>

              <div>
                <p className="text-lg text-slate-400 mb-1">Hospital</p>
                <p className="text-2xl font-bold text-white">City Hospital, Vijayawada</p>
              </div>

              <div>
                <p className="text-lg text-slate-400 mb-1">Next Appointment</p>
                <p className="text-2xl font-bold text-white">25 Nov 2024, 10:00 AM</p>
              </div>

              <a
                href="tel:9876543210"
                className="block w-full min-h-[100px] bg-green-600 hover:bg-green-700 
                         text-white text-3xl font-bold rounded-2xl 
                         transition-colors text-center leading-[100px]"
              >
                📞 Call Doctor
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Family Contacts Overlay */}
      {showFamilyContacts && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl max-w-lg w-full p-8 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-white">👨‍👩‍👧 Family Contacts</h2>
              <button
                onClick={() => setShowFamilyContacts(false)}
                className="text-white hover:text-red-400 transition-colors text-4xl font-bold p-2"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Son */}
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <p className="text-2xl font-bold text-white mb-2">Son - Rajesh</p>
                <a
                  href="tel:9123456789"
                  className="block w-full min-h-[80px] bg-blue-600 hover:bg-blue-700 
                           text-white text-2xl font-bold rounded-xl 
                           transition-colors text-center leading-[80px]"
                >
                  📞 Call Rajesh
                </a>
              </div>

              {/* Daughter */}
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <p className="text-2xl font-bold text-white mb-2">Daughter - Priya</p>
                <a
                  href="tel:9123456790"
                  className="block w-full min-h-[80px] bg-purple-600 hover:bg-purple-700 
                           text-white text-2xl font-bold rounded-xl 
                           transition-colors text-center leading-[80px]"
                >
                  📞 Call Priya
                </a>
              </div>

              {/* Emergency Contact */}
              <div className="bg-red-900/30 rounded-2xl p-6 border-2 border-red-500/30">
                <p className="text-2xl font-bold text-red-400 mb-2">Emergency Contact</p>
                <a
                  href="tel:9112345678"
                  className="block w-full min-h-[80px] bg-red-600 hover:bg-red-700 
                           text-white text-2xl font-bold rounded-xl 
                           transition-colors text-center leading-[80px]"
                >
                  📞 Call Emergency
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
