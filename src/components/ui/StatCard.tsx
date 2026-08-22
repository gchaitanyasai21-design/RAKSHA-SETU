import React from 'react'
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { GlassCard } from './GlassCard'

type TrendDirection = 'up' | 'down' | 'neutral'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: TrendDirection
  trendValue?: string
  color?: string
  subtitle?: string
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend = 'neutral',
  trendValue,
  color = '#DC2626',
  subtitle,
}) => {
  const trendIcon = {
    up: <TrendingUp className="w-4 h-4" />,
    down: <TrendingDown className="w-4 h-4" />,
    neutral: <Minus className="w-4 h-4" />,
  }

  const trendColor = {
    up: 'text-emerald-400',
    down: 'text-red-400',
    neutral: 'text-slate-400',
  }

  return (
    <GlassCard className="relative overflow-hidden" hover>
      <div 
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ backgroundColor: color }}
      />
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="p-3 rounded-xl"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon 
              className="w-6 h-6"
              style={{ color }}
            />
          </div>
        </div>
        {trendValue && (
          <div className={`flex items-center gap-1 text-sm ${trendColor[trend]}`}>
            {trendIcon[trend]}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold text-slate-50">
          {value}
        </div>
        <div className="text-sm text-slate-400 mt-1">
          {title}
        </div>
        {subtitle && (
          <div className="text-xs text-slate-500 mt-1">
            {subtitle}
          </div>
        )}
      </div>
    </GlassCard>
  )
}
