'use client'

import React from 'react'

interface BigButtonGridProps {
  onEmergency: () => void
  onMedicines: () => void
  onDoctor: () => void
  onFamily: () => void
}

export const BigButtonGrid: React.FC<BigButtonGridProps> = ({
  onEmergency,
  onMedicines,
  onDoctor,
  onFamily,
}) => {
  return (
    <div className="grid grid-cols-2 gap-6 w-full max-w-4xl mx-auto px-4">
      {/* EMERGENCY BUTTON - Most prominent */}
      <button
        onClick={onEmergency}
        className="min-h-[200px] md:min-h-[200px] min-h-[160px] rounded-3xl bg-gradient-to-br from-red-600 to-red-800 
                   border-2 border-white/20 shadow-[0_0_30px_rgba(220,38,38,0.3)]
                   hover:brightness-110 active:scale-95 transition-all duration-200
                   flex flex-col items-center justify-center gap-2 p-6"
      >
        <span className="text-7xl">🚨</span>
        <span className="text-2xl font-bold text-white">EMERGENCY</span>
        <span className="text-lg text-red-200">Tap for help</span>
      </button>

      {/* MEDICINES BUTTON */}
      <button
        onClick={onMedicines}
        className="min-h-[200px] md:min-h-[200px] min-h-[160px] rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 
                   border-2 border-white/20
                   hover:brightness-110 active:scale-95 transition-all duration-200
                   flex flex-col items-center justify-center gap-2 p-6"
      >
        <span className="text-7xl">💊</span>
        <span className="text-2xl font-bold text-white">MEDICINES</span>
        <span className="text-lg text-emerald-200">View schedule</span>
      </button>

      {/* DOCTOR BUTTON */}
      <button
        onClick={onDoctor}
        className="min-h-[200px] md:min-h-[200px] min-h-[160px] rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 
                   border-2 border-white/20
                   hover:brightness-110 active:scale-95 transition-all duration-200
                   flex flex-col items-center justify-center gap-2 p-6"
      >
        <span className="text-7xl">👨‍⚕️</span>
        <span className="text-2xl font-bold text-white">DOCTOR</span>
        <span className="text-lg text-blue-200">Call doctor</span>
      </button>

      {/* FAMILY BUTTON */}
      <button
        onClick={onFamily}
        className="min-h-[200px] md:min-h-[200px] min-h-[160px] rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 
                   border-2 border-white/20
                   hover:brightness-110 active:scale-95 transition-all duration-200
                   flex flex-col items-center justify-center gap-2 p-6"
      >
        <span className="text-7xl">👨‍👩‍👧</span>
        <span className="text-2xl font-bold text-white">FAMILY</span>
        <span className="text-lg text-purple-200">Call family</span>
      </button>
    </div>
  )
}
