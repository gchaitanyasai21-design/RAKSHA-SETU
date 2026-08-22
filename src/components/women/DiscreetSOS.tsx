'use client'

import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { TrustedContact } from '@/types'
import toast from 'react-hot-toast'

interface DiscreetSOSProps {
  userId: string
  userLocation: [number, number] | null
  trustedContacts: TrustedContact[]
}

export const DiscreetSOS: React.FC<DiscreetSOSProps> = ({
  userId,
  userLocation,
  trustedContacts,
}) => {
  // Calculator state
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState<string | null>(null)
  const [operation, setOperation] = useState<string | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  // SOS activation state
  const [sosActivated, setSosActivated] = useState(false)
  const tapTimestamps = useRef<number[]>([])
  const locationIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Handle display tapping for SOS activation
  const handleDisplayTap = () => {
    const now = Date.now()
    tapTimestamps.current.push(now)
    
    // Remove taps older than 3 seconds
    tapTimestamps.current = tapTimestamps.current.filter(
      timestamp => now - timestamp < 3000
    )
    
    // Check if 5 taps within 3 seconds
    if (tapTimestamps.current.length >= 5) {
      activateSOS()
      tapTimestamps.current = []
    }
  }

  // Activate SOS silently
  const activateSOS = async () => {
    if (sosActivated) return
    
    try {
      setSosActivated(true)
      
      // Create safety alert in Supabase
      if (userLocation && userId) {
        const contactPhones = trustedContacts.map(c => c.phone)
        
        await supabase.from('safety_alerts').insert({
          user_id: userId,
          alert_type: 'discreet_sos',
          latitude: userLocation[0],
          longitude: userLocation[1],
          status: 'active',
          contacts_notified: contactPhones,
          description: 'Discreet SOS activated via calculator',
        })
        
        // Simulate sending notifications to trusted contacts
        // In a real app, this would send push notifications or SMS
        for (const contact of trustedContacts) {
          console.log(`SOS notification sent to ${contact.name} at ${contact.phone}`)
        }
      }
      
      // Start silent location broadcast
      startLocationBroadcast()
      
      // Show disguised confirmation toast
      toast.success('Note saved ✓', {
        duration: 2000,
        style: {
          background: '#10B981',
          color: 'white',
          fontSize: '14px',
        },
      })
    } catch (error) {
      console.error('Error activating discreet SOS:', error)
      toast.error('Note saved ✓') // Still show disguised message even on error
    }
  }

  // Start silent location broadcast
  const startLocationBroadcast = () => {
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current)
    }
    
    locationIntervalRef.current = setInterval(async () => {
      if (userLocation && userId) {
        try {
          // Update location in safety_alerts
          await supabase
            .from('safety_alerts')
            .update({
              latitude: userLocation[0],
              longitude: userLocation[1],
            })
            .eq('user_id', userId)
            .eq('status', 'active')
            .order('created_at', { ascending: false })
            .limit(1)
        } catch (error) {
          console.error('Error broadcasting location:', error)
        }
      }
    }, 10000) // Every 10 seconds
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (locationIntervalRef.current) {
        clearInterval(locationIntervalRef.current)
      }
    }
  }, [])

  // Calculator functions
  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.')
    }
  }

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display)
    
    if (operation === null) {
      setPreviousValue(display)
    } else if (previousValue) {
      const currentValue = previousValue || '0'
      const newValue = calculate(currentValue, inputValue, operation)
      setDisplay(String(newValue))
      setPreviousValue(String(newValue))
    }
    
    setWaitingForOperand(true)
    setOperation(nextOperation)
  }

  const calculate = (firstValue: string, secondValue: number, operation: string): number => {
    const first = parseFloat(firstValue)
    switch (operation) {
      case '+':
        return first + secondValue
      case '-':
        return first - secondValue
      case '×':
        return first * secondValue
      case '÷':
        return first / secondValue
      default:
        return secondValue
    }
  }

  const handleEqual = () => {
    const inputValue = parseFloat(display)
    
    if (operation === null || previousValue === null) {
      return
    }
    
    const newValue = calculate(previousValue, inputValue, operation)
    setDisplay(String(newValue))
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(true)
  }

  const handleClear = () => {
    setDisplay('0')
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(false)
  }

  const handlePercent = () => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }

  const handleToggleSign = () => {
    const value = parseFloat(display)
    setDisplay(String(value * -1))
  }

  return (
    <div className="bg-slate-800 rounded-2xl p-4 shadow-lg max-w-xs mx-auto">
      {/* Calculator Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Quick Notes</h3>
        {/* Subtle SOS indicator */}
        {sosActivated && (
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
        )}
      </div>

      {/* Calculator Display */}
      <div
        onClick={handleDisplayTap}
        className="bg-slate-900 rounded-xl p-4 mb-4 cursor-pointer relative"
      >
        <div className="text-right text-3xl font-light text-white overflow-hidden">
          {display}
        </div>
        {/* Very subtle hint when SOS is active */}
        {sosActivated && (
          <div className="absolute top-2 right-2 w-2 h-2 bg-green-500/50 rounded-full" />
        )}
      </div>

      {/* Calculator Buttons */}
      <div className="grid grid-cols-4 gap-2">
        {/* Row 1 */}
        <button
          onClick={handleClear}
          className="bg-slate-600 hover:bg-slate-500 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          C
        </button>
        <button
          onClick={handleToggleSign}
          className="bg-slate-600 hover:bg-slate-500 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          ±
        </button>
        <button
          onClick={handlePercent}
          className="bg-slate-600 hover:bg-slate-500 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          %
        </button>
        <button
          onClick={() => performOperation('÷')}
          className="bg-orange-500 hover:bg-orange-400 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          ÷
        </button>

        {/* Row 2 */}
        <button
          onClick={() => inputDigit('7')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          7
        </button>
        <button
          onClick={() => inputDigit('8')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          8
        </button>
        <button
          onClick={() => inputDigit('9')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          9
        </button>
        <button
          onClick={() => performOperation('×')}
          className="bg-orange-500 hover:bg-orange-400 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          ×
        </button>

        {/* Row 3 */}
        <button
          onClick={() => inputDigit('4')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          4
        </button>
        <button
          onClick={() => inputDigit('5')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          5
        </button>
        <button
          onClick={() => inputDigit('6')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          6
        </button>
        <button
          onClick={() => performOperation('-')}
          className="bg-orange-500 hover:bg-orange-400 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          −
        </button>

        {/* Row 4 */}
        <button
          onClick={() => inputDigit('1')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          1
        </button>
        <button
          onClick={() => inputDigit('2')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          2
        </button>
        <button
          onClick={() => inputDigit('3')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          3
        </button>
        <button
          onClick={() => performOperation('+')}
          className="bg-orange-500 hover:bg-orange-400 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          +
        </button>

        {/* Row 5 */}
        <button
          onClick={() => inputDigit('0')}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors col-span-2"
        >
          0
        </button>
        <button
          onClick={inputDecimal}
          className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          .
        </button>
        <button
          onClick={handleEqual}
          className="bg-orange-500 hover:bg-orange-400 text-white p-4 rounded-lg text-lg font-medium transition-colors"
        >
          =
        </button>
      </div>
    </div>
  )
}
