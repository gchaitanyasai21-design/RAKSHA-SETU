'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

interface SOSHoldButtonProps {
  onActivate: () => void
  onDeactivate?: () => void
  size?: number
  holdDuration?: number
  disabled?: boolean
  isActive?: boolean
}

export const SOSHoldButton: React.FC<SOSHoldButtonProps> = ({
  onActivate,
  onDeactivate,
  size = 128,
  holdDuration = 3000,
  disabled = false,
  isActive: externalActive = false,
}) => {
  const [progress, setProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const [internalActive, setInternalActive] = useState(false)
  
  const startTimeRef = useRef<number | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const circumference = 2 * Math.PI * ((size - 16) / 2) // Subtract padding

  const isActive = externalActive || internalActive

  const startHold = useCallback(() => {
    if (isActive || disabled) return

    setIsHolding(true)
    startTimeRef.current = Date.now()

    intervalRef.current = setInterval(() => {
      if (startTimeRef.current) {
        const elapsed = Date.now() - startTimeRef.current
        const newProgress = Math.min(100, (elapsed / holdDuration) * 100)
        setProgress(newProgress)

        if (newProgress >= 100) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
          }
          setInternalActive(true)
          setIsHolding(false)
          setProgress(100)
          onActivate()
        }
      }
    }, 50)
  }, [isActive, disabled, holdDuration, onActivate])

  const cancelHold = useCallback(() => {
    if (isActive) return

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    setIsHolding(false)
    setProgress(0)
    startTimeRef.current = null
  }, [isActive])

  const handleDeactivate = useCallback(() => {
    setInternalActive(false)
    setProgress(0)
    if (onDeactivate) {
      onDeactivate()
    }
  }, [onDeactivate])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    startHold()
  }

  const handleMouseUp = () => {
    cancelHold()
  }

  const handleMouseLeave = () => {
    cancelHold()
  }

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    startHold()
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    cancelHold()
  }

  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative"
        style={{ width: size, height: size }}
      >
        {/* Background glow */}
        <div
          className={`absolute inset-0 rounded-full blur-xl transition-all duration-300 ${
            isHolding
              ? 'bg-red-600/60'
              : isActive
                ? 'bg-red-600/80 animate-pulse'
                : 'bg-red-600/30'
          }`}
        />

        {/* SVG Progress Ring */}
        <svg
          width={size}
          height={size}
          className="relative z-10"
          style={{ transform: 'rotate(-90deg)' }}
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={(size - 16) / 2}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="4"
          />

          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={(size - 16) / 2}
            fill="none"
            stroke={isActive ? '#10b981' : '#ef4444'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-75 ease-out"
          />
        </svg>

        {/* Center button */}
        <button
          disabled={disabled}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`absolute inset-2 rounded-full font-bold text-white transition-all duration-200 ${
            isHolding
              ? 'scale-95 bg-gradient-to-br from-red-600 to-red-800'
              : isActive
                ? 'scale-100 bg-gradient-to-br from-green-600 to-green-800'
                : 'scale-100 bg-gradient-to-br from-red-600 to-red-800 hover:scale-105'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          style={{ width: size - 16, height: size - 16 }}
        >
          {isActive ? (
            <span className="text-sm">✓ ACTIVE</span>
          ) : (
            <span className="text-xl">SOS</span>
          )}
        </button>
      </div>

      {/* Instructional text */}
      <div className="text-center">
        {isActive ? (
          <p className="text-sm font-medium text-emerald-400">Emergency SOS is active</p>
        ) : isHolding ? (
          <p className="text-sm font-medium text-red-400">Keep holding...</p>
        ) : (
          <p className="text-sm text-slate-400">
            Hold for {holdDuration / 1000} seconds to activate
          </p>
        )}
      </div>

      {/* Deactivate button when active */}
      {isActive && onDeactivate && (
        <button
          onClick={handleDeactivate}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Cancel Emergency
        </button>
      )}
    </div>
  )
}
