'use client'

import { useRouter } from 'next/navigation'
import { Siren } from 'lucide-react'

export const UniversalSOSFAB: React.FC = () => {
  const router = useRouter()

  const handleClick = () => {
    router.push('/emergency')
  }

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-red-600 pulse-ring" />
        <button
          onClick={handleClick}
          className="relative w-16 h-16 rounded-full bg-gradient-to-br from-red-600 to-red-800 text-white flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.5)] hover:shadow-[0_0_40px_rgba(220,38,38,0.7)] hover:scale-110 active:scale-95 transition-all duration-300"
        >
          <Siren className="w-8 h-8" />
        </button>
      </div>
    </div>
  )
}
