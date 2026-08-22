'use client'

import React, { useState, useEffect, useRef } from 'react'
import { AlertTriangle } from 'lucide-react'

interface SOSHoldButtonProps {
  onActivate: () => void
  disabled?: boolean
  holdDuration?: number
}

export const SOSHoldButton: React.FC<SOSHoldButtonProps> = ({
  onActivate,
  disabled = false,
  holdDuration = 3000,
}) => {
  const [isHolding, setIsHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const progressRef = useRef<NodeJS.Timeout | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const startHold = () => {
    if (disabled) return

    setIsHolding(true)
    setProgress(0)

    const startTime = Date.now()

    const updateProgress = () => {
      const elapsed = Date.now() - startTime
      const newProgress = Math.min((elapsed / holdDuration) * 100, 100)
      setProgress(newProgress)

      if (newProgress < 100) {
        animationFrameRef.current = requestAnimationFrame(updateProgress)
      }
    }

    animationFrameRef.current = requestAnimationFrame(updateProgress)

    timerRef.current = setTimeout(() => {
      onActivate()
      setIsHolding(false)
      setProgress(0)
    }, holdDuration)
  }

  const endHold = () => {
    setIsHolding(false)
    setProgress(0)

    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (progressRef.current) {
      clearTimeout(progressRef.current)
      progressRef.current = null
    }

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (progressRef.current) clearTimeout(progressRef.current)
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <div
          className={`absolute inset-0 rounded-full transition-all duration-300 ${
            isHolding ? 'bg-red-500 scale-110' : 'bg-red-500/20'
          }`}
          style={{
            transform: `scale(${1 + progress / 200})`,
            opacity: isHolding ? 0.3 + progress / 200 : 0.2,
          }}
        />

        <button
          onMouseDown={startHold}
          onMouseUp={endHold}
          onMouseLeave={endHold}
          onTouchStart={startHold}
          onTouchEnd={endHold}
          disabled={disabled}
          className={`relative w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-300 ${
            disabled
              ? 'bg-gray-600 cursor-not-allowed'
              : isHolding
              ? 'bg-red-600 scale-105'
              : 'bg-red-500 hover:bg-red-600 cursor-pointer'
          }`}
        >
          <AlertTriangle className="w-12 h-12 text-white mb-1" />
          <span className="text-white font-bold text-lg">SOS</span>
        </button>

        <svg
          className="absolute inset-0 -rotate-90"
          width="128"
          height="128"
          viewBox="0 0 128 128"
        >
          <circle
            cx="64"
            cy="64"
            r="60"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="8"
          />
          <circle
            cx="64"
            cy="64"
            r="60"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(progress / 100) * 377} 377`}
            className="transition-all duration-75"
          />
        </svg>
      </div>

      <p className="text-white/60 text-sm text-center">
        {isHolding ? 'Hold to activate...' : 'Hold for 3 seconds to activate'}
      </p>
    </div>
  )
}
