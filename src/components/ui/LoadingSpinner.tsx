import React from 'react'

type SpinnerSize = 'sm' | 'md' | 'lg'

interface LoadingSpinnerProps {
  size?: SpinnerSize
  color?: string
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
}

const borderClasses: Record<SpinnerSize, string> = {
  sm: 'border-2',
  md: 'border-3',
  lg: 'border-4',
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'border-blue-500',
}) => {
  return (
    <div
      className={`${sizeClasses[size]} ${borderClasses[size]} rounded-full ${color} border-t-transparent animate-spin`}
      role="status"
      aria-label="Loading"
    />
  )
}
