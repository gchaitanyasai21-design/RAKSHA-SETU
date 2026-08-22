'use client'

import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { MedicineReminder } from '@/types'

interface MedicineTimelineProps {
  userId: string
  isOpen: boolean
  onClose: () => void
}

interface MedicineWithStatus extends MedicineReminder {
  isMissed: boolean
}

export const MedicineTimeline: React.FC<MedicineTimelineProps> = ({
  userId,
  isOpen,
  onClose,
}) => {
  const [medicines, setMedicines] = useState<MedicineWithStatus[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen && userId) {
      fetchMedicines()
    }
  }, [isOpen, userId])

  const fetchMedicines = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('medicine_reminders')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('scheduled_time', { ascending: true })

      if (error) {
        console.error('Error fetching medicines:', error)
        // Use demo data if fetch fails
        setMedicines(getDemoMedicines())
      } else if (!data || data.length === 0) {
        // Use demo data if no records found
        setMedicines(getDemoMedicines())
      } else {
        // Check for missed medicines
        const now = new Date()
        const currentTime = now.getHours() * 60 + now.getMinutes()
        
        const medicinesWithStatus = data.map((med: MedicineReminder) => {
          const [hours, minutes] = med.scheduled_time.split(':').map(Number)
          const scheduledMinutes = hours * 60 + minutes
          const isMissed = !med.is_taken && scheduledMinutes < currentTime
          return { ...med, isMissed }
        })
        
        setMedicines(medicinesWithStatus)
      }
    } catch (error) {
      console.error('Error fetching medicines:', error)
      setMedicines(getDemoMedicines())
    } finally {
      setLoading(false)
    }
  }

  const getDemoMedicines = (): MedicineWithStatus[] => {
    const now = new Date()
    const currentTime = now.getHours() * 60 + now.getMinutes()
    
    return [
      {
        id: '1',
        user_id: userId,
        medicine_name: 'Metformin 500mg',
        dosage: '1 tablet',
        scheduled_time: '08:00',
        frequency: 'daily',
        is_taken: false,
        taken_at: null,
        notes: null,
        is_active: true,
        isMissed: !false && (8 * 60) < currentTime,
      },
      {
        id: '2',
        user_id: userId,
        medicine_name: 'Amlodipine 5mg',
        dosage: '1 tablet',
        scheduled_time: '09:00',
        frequency: 'daily',
        is_taken: true,
        taken_at: null,
        notes: null,
        is_active: true,
        isMissed: false,
      },
      {
        id: '3',
        user_id: userId,
        medicine_name: 'Aspirin 75mg',
        dosage: '1 tablet',
        scheduled_time: '14:00',
        frequency: 'daily',
        is_taken: false,
        taken_at: null,
        notes: null,
        is_active: true,
        isMissed: !false && (14 * 60) < currentTime,
      },
      {
        id: '4',
        user_id: userId,
        medicine_name: 'Insulin',
        dosage: '10 units',
        scheduled_time: '19:00',
        frequency: 'daily',
        is_taken: false,
        taken_at: null,
        notes: null,
        is_active: true,
        isMissed: !false && (19 * 60) < currentTime,
      },
      {
        id: '5',
        user_id: userId,
        medicine_name: 'Calcium + Vitamin D',
        dosage: '1 tablet',
        scheduled_time: '21:00',
        frequency: 'daily',
        is_taken: false,
        taken_at: null,
        notes: null,
        is_active: true,
        isMissed: !false && (21 * 60) < currentTime,
      },
    ]
  }

  const toggleMedicineStatus = async (medicine: MedicineWithStatus) => {
    try {
      const newStatus = !medicine.is_taken
      const { error } = await supabase
        .from('medicine_reminders')
        .update({ 
          is_taken: newStatus,
          taken_at: newStatus ? new Date().toISOString() : null
        })
        .eq('id', medicine.id)

      if (error) {
        console.error('Error updating medicine status:', error)
        // Update local state even if Supabase fails
        setMedicines(prev => 
          prev.map(m => 
            m.id === medicine.id 
              ? { ...m, is_taken: newStatus, isMissed: false }
              : m
          )
        )
      } else {
        setMedicines(prev => 
          prev.map(m => 
            m.id === medicine.id 
              ? { ...m, is_taken: newStatus, isMissed: false }
              : m
          )
        )
      }
    } catch (error) {
      console.error('Error updating medicine status:', error)
      // Update local state even if Supabase fails
      setMedicines(prev => 
        prev.map(m => 
          m.id === medicine.id 
            ? { ...m, is_taken: !medicine.is_taken, isMissed: false }
            : m
        )
      )
    }
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    const period = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`
  }

  const getCurrentDate = () => {
    const now = new Date()
    return now.toLocaleDateString('en-IN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const takenCount = medicines.filter(m => m.is_taken).length
  const totalCount = medicines.length

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 border border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            💊 Today's Medicines
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-red-400 transition-colors text-4xl font-bold p-2"
          >
            ✕
          </button>
        </div>

        {/* Date */}
        <p className="text-xl text-slate-400 mb-6">{getCurrentDate()}</p>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⏳</div>
            <p className="text-xl text-slate-400">Loading medicines...</p>
          </div>
        ) : (
          <>
            {/* Medicine List */}
            <div className="space-y-4 mb-6">
              {medicines.map((medicine) => (
                <div
                  key={medicine.id}
                  className={`min-h-[80px] rounded-2xl border-2 p-4 flex items-center gap-4 ${
                    medicine.is_taken
                      ? 'bg-emerald-900/30 border-emerald-500/30'
                      : medicine.isMissed
                      ? 'bg-red-900/30 border-red-500/30'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  {/* Time */}
                  <div className="flex-shrink-0">
                    <span className="text-2xl font-bold text-white">
                      {formatTime(medicine.scheduled_time)}
                    </span>
                  </div>

                  {/* Medicine Info */}
                  <div className="flex-grow">
                    <p className="text-xl font-bold text-white mb-1">
                      {medicine.medicine_name}
                    </p>
                    <p className="text-lg text-slate-400">{medicine.dosage}</p>
                  </div>

                  {/* Status Button */}
                  <button
                    onClick={() => toggleMedicineStatus(medicine)}
                    className="min-w-[80px] min-h-[80px] rounded-xl flex items-center justify-center transition-all"
                  >
                    {medicine.is_taken ? (
                      <div className="text-center">
                        <span className="text-4xl">✅</span>
                        <p className="text-sm text-emerald-400 font-bold mt-1">Taken</p>
                      </div>
                    ) : medicine.isMissed ? (
                      <div className="text-center">
                        <span className="text-2xl font-bold text-red-400">Missed!</span>
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-full border-4 border-white/30 flex items-center justify-center">
                        <span className="text-white/50 text-2xl">○</span>
                      </div>
                    )}
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="bg-white/5 rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xl text-white font-bold">
                  {takenCount} of {totalCount} taken today
                </p>
                <span className="text-2xl">{Math.round((takenCount / totalCount) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-4">
                <div
                  className="bg-emerald-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${(takenCount / totalCount) * 100}%` }}
                />
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-full min-h-[80px] bg-blue-600 hover:bg-blue-700 text-white text-2xl font-bold rounded-2xl transition-colors"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  )
}
