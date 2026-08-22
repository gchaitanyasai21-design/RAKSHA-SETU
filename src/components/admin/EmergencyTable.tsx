'use client'

import { useState, useEffect } from 'react'
import { Siren, RefreshCw, Check, Truck, MoreHorizontal } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Emergency, Ambulance } from '@/types'
import { timeAgo } from '@/lib/utils'
import { SEVERITY_COLORS } from '@/lib/constants'
import toast from 'react-hot-toast'

type FilterType = 'all' | 'active' | 'assigned' | 'resolved'

export const EmergencyTable: React.FC = () => {
  const [emergencies, setEmergencies] = useState<Emergency[]>([])
  const [ambulances, setAmbulances] = useState<Ambulance[]>([])
  const [filter, setFilter] = useState<FilterType>('all')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchEmergencies = async () => {
    try {
      let query = supabase.from('emergencies').select('*').order('created_at', { ascending: false })

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setEmergencies(data || [])
    } catch (error) {
      console.error('Error fetching emergencies:', error)
      toast.error('Failed to fetch emergencies')
    } finally {
      setLoading(false)
    }
  }

  const fetchAmbulances = async () => {
    try {
      const { data, error } = await supabase
        .from('ambulances')
        .select('*')
        .eq('status', 'available')

      if (error) throw error
      setAmbulances(data || [])
    } catch (error) {
      console.error('Error fetching ambulances:', error)
    }
  }

  useEffect(() => {
    fetchEmergencies()
    fetchAmbulances()
  }, [filter])

  const handleAssignAmbulance = async (emergencyId: string, ambulanceId: string) => {
    setActionLoading(emergencyId)
    try {
      const { error: updateError } = await supabase
        .from('emergencies')
        .update({
          assigned_ambulance_id: ambulanceId,
          status: 'assigned',
        })
        .eq('id', emergencyId)

      if (updateError) throw updateError

      const { error: ambulanceError } = await supabase
        .from('ambulances')
        .update({
          status: 'busy',
          current_emergency_id: emergencyId,
        })
        .eq('id', ambulanceId)

      if (ambulanceError) throw ambulanceError

      toast.success('Ambulance assigned successfully')
      fetchEmergencies()
      fetchAmbulances()
    } catch (error) {
      console.error('Error assigning ambulance:', error)
      toast.error('Failed to assign ambulance')
    } finally {
      setActionLoading(null)
    }
  }

  const handleResolve = async (emergencyId: string) => {
    setActionLoading(emergencyId)
    try {
      const emergency = emergencies.find(e => e.id === emergencyId)
      if (!emergency) return

      const responseTimeSeconds = Math.floor(
        (new Date().getTime() - new Date(emergency.created_at).getTime()) / 1000
      )

      const { error: updateError } = await supabase
        .from('emergencies')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          response_time_seconds: responseTimeSeconds,
        })
        .eq('id', emergencyId)

      if (updateError) throw updateError

      if (emergency.assigned_ambulance_id) {
        await supabase
          .from('ambulances')
          .update({
            status: 'available',
            current_emergency_id: null,
          })
          .eq('id', emergency.assigned_ambulance_id)
      }

      toast.success('Emergency resolved successfully')
      fetchEmergencies()
      fetchAmbulances()
    } catch (error) {
      console.error('Error resolving emergency:', error)
      toast.error('Failed to resolve emergency')
    } finally {
      setActionLoading(null)
    }
  }

  const getSeverityBadge = (severity: string) => {
    const colors = SEVERITY_COLORS[severity as keyof typeof SEVERITY_COLORS] || SEVERITY_COLORS.STANDARD
    return (
      <Badge variant={severity === 'CRITICAL' ? 'danger' : severity === 'URGENT' ? 'warning' : 'success'} size="sm" pulse={severity === 'CRITICAL'}>
        {severity}
      </Badge>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, any> = {
      active: { variant: 'danger' as const, pulse: true },
      assigned: { variant: 'warning' as const, pulse: false },
      en_route: { variant: 'info' as const, pulse: false },
      resolved: { variant: 'success' as const, pulse: false },
      cancelled: { variant: 'default' as const, pulse: false },
    }
    const config = statusColors[status] || statusColors.active
    return <Badge variant={config.variant} size="sm" pulse={config.pulse}>{status}</Badge>
  }

  const getTypeBadge = (type: string) => {
    const typeColors: Record<string, string> = {
      medical: 'bg-red-500/20 text-red-400 border-red-500/30',
      fire: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      police: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      accident: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    }
    const colorClass = typeColors[type] || 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    return <Badge variant="default" size="sm" className={colorClass}>{type}</Badge>
  }

  const filteredEmergencies = filter === 'all' 
    ? emergencies 
    : emergencies.filter(e => e.status === filter)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Emergency Management</h1>
          <p className="text-slate-400 text-sm mt-1">
            Showing {filteredEmergencies.length} emergencies
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchEmergencies}>
          Refresh
        </Button>
      </div>

      {/* Filter Tabs */}
      <GlassCard>
        <div className="flex gap-2">
          {(['all', 'active', 'assigned', 'resolved'] as FilterType[]).map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === filterType
                  ? 'bg-blue-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Table */}
      <GlassCard>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredEmergencies.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Siren className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No emergencies found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">ID</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Type</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Severity</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Location</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Created</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmergencies.map((emergency) => (
                  <tr key={emergency.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-sm text-slate-300 font-mono">
                      {emergency.id.slice(0, 8)}
                    </td>
                    <td className="py-3 px-4">
                      {getTypeBadge(emergency.type)}
                    </td>
                    <td className="py-3 px-4">
                      {getSeverityBadge(emergency.severity)}
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(emergency.status)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-300">
                      {emergency.latitude.toFixed(4)}, {emergency.longitude.toFixed(4)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {timeAgo(emergency.created_at)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {emergency.status === 'active' && ambulances.length > 0 && (
                          <select
                            className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm text-slate-300 cursor-pointer"
                            onChange={(e) => e.target.value && handleAssignAmbulance(emergency.id, e.target.value)}
                            disabled={actionLoading === emergency.id}
                          >
                            <option value="">Assign...</option>
                            {ambulances.map((amb) => (
                              <option key={amb.id} value={amb.id}>
                                {amb.vehicle_number}
                              </option>
                            ))}
                          </select>
                        )}
                        {emergency.status !== 'resolved' && emergency.status !== 'cancelled' && (
                          <Button
                            variant="success"
                            size="sm"
                            icon={Check}
                            onClick={() => handleResolve(emergency.id)}
                            loading={actionLoading === emergency.id}
                          >
                            Resolve
                          </Button>
                        )}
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
