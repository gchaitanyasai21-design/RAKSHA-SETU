'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

interface BackButtonProps {
  href?: string
  label?: string
}

export const BackButton: React.FC<BackButtonProps> = ({
  href = '/home',
  label = 'Back to Home',
}) => {
  const router = useRouter()

  const handleClick = () => {
    router.push(href)
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer text-sm"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{label}</span>
    </button>
  )
}
