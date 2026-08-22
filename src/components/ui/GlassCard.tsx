import React from 'react'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
  padding?: string
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hover = false,
  onClick,
  padding = 'p-6',
}) => {
  const baseClasses = 'bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl shadow-xl'
  const hoverClasses = hover
    ? 'hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] transition-all duration-300 cursor-pointer'
    : ''
  const clickClasses = onClick ? 'cursor-pointer' : ''

  return (
    <div
      className={`${baseClasses} ${hoverClasses} ${clickClasses} ${padding} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
