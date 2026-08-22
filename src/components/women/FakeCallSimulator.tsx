'use client'

import React, { useState, useEffect, useRef } from 'react'

type CallState = 'idle' | 'scheduling' | 'ringing' | 'connected'

interface FakeCallSimulatorProps {
  onCallEnd: () => void
}

export const FakeCallSimulator: React.FC<FakeCallSimulatorProps> = ({
  onCallEnd,
}) => {
  const [callState, setCallState] = useState<CallState>('idle')
  const [callerName, setCallerName] = useState('Mom')
  const [delay, setDelay] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [callDuration, setCallDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isSpeakerOn, setIsSpeakerOn] = useState(false)

  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const callDurationIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const vibrationIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Schedule the fake call
  const scheduleCall = () => {
    if (delay === 0) {
      // Instant call
      startRinging()
    } else {
      setCallState('scheduling')
      setCountdown(delay)
      
      countdownIntervalRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownIntervalRef.current!)
            startRinging()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
  }

  // Start ringing
  const startRinging = () => {
    setCallState('ringing')
    
    // Vibrate if available
    if (navigator.vibrate) {
      vibrationIntervalRef.current = setInterval(() => {
        navigator.vibrate([200, 100, 200])
      }, 1000)
    }
  }

  // Accept call
  const acceptCall = () => {
    setCallState('connected')
    setCallDuration(0)
    
    // Stop vibration
    if (vibrationIntervalRef.current) {
      clearInterval(vibrationIntervalRef.current)
    }
    
    // Start call duration timer
    callDurationIntervalRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1)
    }, 1000)
  }

  // Decline call
  const declineCall = () => {
    endCall()
  }

  // End call
  const endCall = () => {
    // Clear all intervals
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current)
    }
    if (callDurationIntervalRef.current) {
      clearInterval(callDurationIntervalRef.current)
    }
    if (vibrationIntervalRef.current) {
      clearInterval(vibrationIntervalRef.current)
    }
    
    setCallState('idle')
    setCallDuration(0)
    setCountdown(0)
    onCallEnd()
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current)
      }
      if (callDurationIntervalRef.current) {
        clearInterval(callDurationIntervalRef.current)
      }
      if (vibrationIntervalRef.current) {
        clearInterval(vibrationIntervalRef.current)
      }
    }
  }, [])

  // Format call duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Get caller initial
  const getCallerInitial = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  // Caller presets
  const callerPresets = ['Mom', 'Dad', 'Boss', 'Sister', 'Brother', 'Friend']

  // Scheduling UI
  if (callState === 'idle') {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
            <span className="text-2xl">📞</span>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Fake Call Simulator</h3>
            <p className="text-slate-400 text-sm">
              Schedule a realistic incoming call to exit unsafe situations
            </p>
          </div>
        </div>

        {/* Caller Name Input */}
        <div className="mb-4">
          <label className="block text-slate-300 text-sm mb-2">Caller Name</label>
          <div className="flex gap-2 flex-wrap">
            {callerPresets.map((preset) => (
              <button
                key={preset}
                onClick={() => setCallerName(preset)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  callerName === preset
                    ? 'bg-green-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {preset}
              </button>
            ))}
            <input
              type="text"
              value={callerName}
              onChange={(e) => setCallerName(e.target.value)}
              placeholder="Custom name"
              className="px-4 py-2 rounded-lg bg-slate-700 text-white text-sm border border-slate-600 focus:border-green-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Delay Options */}
        <div className="mb-4">
          <label className="block text-slate-300 text-sm mb-2">Delay</label>
          <div className="flex gap-2 flex-wrap">
            {[
              { label: 'Now', value: 0 },
              { label: '30 seconds', value: 30 },
              { label: '1 minute', value: 60 },
              { label: '5 minutes', value: 300 },
            ].map((option) => (
              <button
                key={option.label}
                onClick={() => setDelay(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  delay === option.value
                    ? 'bg-green-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Schedule Button */}
        <button
          onClick={scheduleCall}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors"
        >
          Schedule Call
        </button>
      </div>
    )
  }

  // Scheduling countdown UI
  if (callState === 'scheduling') {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
        <div className="text-4xl mb-4">⏰</div>
        <h3 className="text-xl font-bold text-white mb-2">Call Scheduled</h3>
        <p className="text-slate-400 mb-4">Incoming call in {countdown} seconds...</p>
        <button
          onClick={() => {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current)
            }
            setCallState('idle')
            setCountdown(0)
          }}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    )
  }

  // Ringing UI (Full screen overlay)
  if (callState === 'ringing') {
    return (
      <div className="fixed inset-0 z-[70] bg-gradient-to-b from-green-950 to-black flex flex-col items-center justify-between p-8">
        {/* Caller Info */}
        <div className="text-center mt-20">
          <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <span className="text-6xl font-bold text-white">
              {getCallerInitial(callerName)}
            </span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">{callerName}</h2>
          <p className="text-green-400 text-xl animate-pulse">Incoming call...</p>
        </div>

        {/* Call Actions */}
        <div className="flex items-center justify-center gap-12 mb-20">
          {/* Decline Button */}
          <button
            onClick={declineCall}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors">
              <span className="text-4xl">📵</span>
            </div>
            <span className="text-white font-medium">Decline</span>
          </button>

          {/* Accept Button */}
          <button
            onClick={acceptCall}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center shadow-lg hover:bg-green-700 transition-colors">
              <span className="text-4xl">📞</span>
            </div>
            <span className="text-white font-medium">Accept</span>
          </button>
        </div>
      </div>
    )
  }

  // Connected UI (Full screen overlay)
  if (callState === 'connected') {
    return (
      <div className="fixed inset-0 z-[70] bg-gradient-to-b from-slate-900 to-black flex flex-col items-center justify-between p-8">
        {/* Caller Info */}
        <div className="text-center mt-16">
          <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-4xl font-bold text-white">
              {getCallerInitial(callerName)}
            </span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-1">{callerName}</h2>
          <p className="text-slate-400 text-lg">{formatDuration(callDuration)}</p>
        </div>

        {/* Call Status */}
        <div className="text-center">
          <p className="text-green-400 text-lg">Call in progress...</p>
        </div>

        {/* Call Controls */}
        <div className="w-full max-w-xs">
          {/* Top Row */}
          <div className="flex justify-around mb-8">
            <button
              onClick={() => setIsSpeakerOn(!isSpeakerOn)}
              className={`flex flex-col items-center gap-2 ${
                isSpeakerOn ? 'text-green-400' : 'text-slate-400'
              }`}
            >
              <div className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center">
                <span className="text-2xl">🔊</span>
              </div>
              <span className="text-sm">Speaker</span>
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`flex flex-col items-center gap-2 ${
                isMuted ? 'text-green-400' : 'text-slate-400'
              }`}
            >
              <div className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center">
                <span className="text-2xl">{isMuted ? '🔇' : '🎤'}</span>
              </div>
              <span className="text-sm">{isMuted ? 'Unmute' : 'Mute'}</span>
            </button>

            <button className="flex flex-col items-center gap-2 text-slate-400">
              <div className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center">
                <span className="text-2xl">⌨️</span>
              </div>
              <span className="text-sm">Keypad</span>
            </button>
          </div>

          {/* End Call Button */}
          <button
            onClick={endCall}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-full font-bold text-lg transition-colors flex items-center justify-center gap-2"
          >
            <span className="text-2xl">📵</span>
            End Call
          </button>
        </div>
      </div>
    )
  }

  return null
}
