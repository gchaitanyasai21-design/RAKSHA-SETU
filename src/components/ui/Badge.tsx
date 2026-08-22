import React from 'react'

type BadgeVariant = 'default' | 'success' | 'danger' | 'warning' | 'info' | 'purple'
type BadgeSize = 'sm' | 'md' | 'lg'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  pulse?: boolean
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-slate-600/30 text-slate-300',
  success: 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30',
  danger: 'bg-red-600/20 text-red-400 border border-red-500/30',
  warning: 'bg-amber-600/20 text-amber-400 border border-amber-500/30',
  info: 'bg-blue-600/20 text-blue-400 border border-blue-500/30',
  purple: 'bg-purple-600/20 text-purple-400 border border-purple-500/30',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
  lg: 'text-base px-4 py-1.5',
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  pulse = false,
  className = '',
}) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full'
  const variantClass = variantClasses[variant]
  const sizeClass = sizeClasses[size]
  const pulseClass = pulse ? 'animate-pulse' : ''

  return (
    <span className={`${baseClasses} ${variantClass} ${sizeClass} ${pulseClass} ${className}`}>
      {children}
    </span>
  )
}
