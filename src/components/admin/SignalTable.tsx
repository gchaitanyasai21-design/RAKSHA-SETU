'use client'

import { useState, useEffect } from 'react'
import { TrafficCone, RefreshCw, RotateCcw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { TrafficSignal } from '@/types'
import { timeAgo } from '@/lib/utils'
import toast from 'react-hot-toast'

export const SignalTable: React.FC = () => {
  const [signals, setSignals] = useState<TrafficSignal[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchSignals = async () => {
    try {
      const { data, error } = await supabase
        .from('traffic_signals')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true })

      if (error) throw error
      setSignals(data || [])
    } catch (error) {
      console.error('Error fetching signals:', error)
      toast.error('Failed to fetch traffic signals')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSignals()
  }, [])

  const logAdminAction = async (action: string, signalId: string, details: Record<string, any>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('admin_logs').insert({
          admin_id: user.id,
          action,
          module: 'traffic_signals',
          target_id: signalId,
          target_type: 'traffic_signal',
          details,
        })
      }
    } catch (error) {
      console.error('Error logging admin action:', error)
    }
  }

  const handleForceGreen = async (signalId: string) => {
    setActionLoading(signalId)
    try {
      const { error } = await supabase
        .from('traffic_signals')
        .update({ state: 'green', is_crossed: false })
        .eq('id', signalId)

      if (error) throw error

      await logAdminAction('force_green', signalId, { previous_state: 'red' })
      toast.success('Signal forced to GREEN')
      fetchSignals()
    } catch (error) {
      console.error('Error forcing green:', error)
      toast.error('Failed to force signal to green')
    } finally {
      setActionLoading(null)
    }
  }

  const handleForceRed = async (signalId: string) => {
    setActionLoading(signalId)
    try {
      const { error } = await supabase
        .from('traffic_signals')
        .update({ state: 'red', is_crossed: false })
        .eq('id', signalId)

      if (error) throw error

      await logAdminAction('force_red', signalId, { previous_state: 'green' })
      toast.success('Signal forced to RED')
      fetchSignals()
    } catch (error) {
      console.error('Error forcing red:', error)
      toast.error('Failed to force signal to red')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReset = async (signalId: string) => {
    setActionLoading(signalId)
    try {
      const { error } = await supabase
        .from('traffic_signals')
        .update({ state: 'red', is_crossed: false })
        .eq('id', signalId)

      if (error) throw error

      await logAdminAction('reset', signalId, { action: 'signal_reset' })
      toast.success('Signal reset successfully')
      fetchSignals()
    } catch (error) {
      console.error('Error resetting signal:', error)
      toast.error('Failed to reset signal')
    } finally {
      setActionLoading(null)
    }
  }

  const getStateIndicator = (state: string, isCrossed: boolean) => {
    if (isCrossed) {
      return <div className="w-4 h-4 rounded-full bg-slate-500" />
    }

    const stateColors: Record<string, string> = {
      red: 'bg-red-500',
      yellow: 'bg-yellow-500',
      green: 'bg-green-500',
    }
    return <div className={`w-4 h-4 rounded-full ${stateColors[state] || 'bg-slate-500'}`} />
  }

  const getStateBadge = (state: string, isCrossed: boolean) => {
    if (isCrossed) {
      return <Badge variant="default" size="sm">Crossed</Badge>
    }

    const stateColors: Record<string, any> = {
      red: { variant: 'danger' as const, pulse: false },
      yellow: { variant: 'warning' as const, pulse: false },
      green: { variant: 'success' as const, pulse: false },
    }
    const config = stateColors[state] || stateColors.red
    return <Badge variant={config.variant} size="sm" pulse={config.pulse}>{state.toUpperCase()}</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Traffic Signal Management</h1>
          <p className="text-slate-400 text-sm mt-1">
            Managing {signals.length} active signals
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchSignals}>
          Refresh
        </Button>
      </div>

      {/* Table */}
      <GlassCard>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : signals.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <TrafficCone className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No traffic signals found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Intersection</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">State</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Is Crossed</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((signal) => (
                  <tr key={signal.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-sm text-slate-300 font-medium">
                      {signal.name}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {signal.intersection}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getStateIndicator(signal.state, signal.is_crossed)}
                        {getStateBadge(signal.state, signal.is_crossed)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={signal.is_crossed ? 'danger' : 'success'} size="sm">
                        {signal.is_crossed ? 'Yes' : 'No'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {signal.state === 'red' && !signal.is_crossed && (
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => handleForceGreen(signal.id)}
                            loading={actionLoading === signal.id}
                          >
                            Force GREEN
                          </Button>
                        )}
                        {signal.state === 'green' && !signal.is_crossed && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleForceRed(signal.id)}
                            loading={actionLoading === signal.id}
                          >
                            Force RED
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={RotateCcw}
                          onClick={() => handleReset(signal.id)}
                          loading={actionLoading === signal.id}
                        >
                          Reset
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  )
}
