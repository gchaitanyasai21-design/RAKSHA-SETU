'use client'

import { useState, useEffect } from 'react'
import { Users, Siren, Truck, Clock, Droplets, Server, ArrowRight, RefreshCw, Map, FileText } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { StatCard } from '@/components/ui/StatCard'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Emergency, AdminLog } from '@/types'
import { timeAgo } from '@/lib/utils'
import { SEVERITY_COLORS } from '@/lib/constants'

interface SystemStats {
  totalUsers: number
  activeEmergencies: number
  availableAmbulances: number
  totalAmbulances: number
  avgResponseTime: number
  activeBloodRequests: number
  systemUptime: string
}

export const DashboardView: React.FC = () => {
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    activeEmergencies: 0,
    availableAmbulances: 0,
    totalAmbulances: 0,
    avgResponseTime: 0,
    activeBloodRequests: 0,
    systemUptime: '99.9%',
  })
  const [recentEmergencies, setRecentEmergencies] = useState<Emergency[]>([])
  const [recentLogs, setRecentLogs] = useState<AdminLog[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchDashboardData = async () => {
    try {
      const [
        usersCount,
        emergenciesCount,
        ambulancesData,
        resolvedEmergencies,
        bloodRequestsCount,
        recentEmergenciesData,
        recentLogsData,
      ] = await Promise.all([
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('emergencies').select('id', { count: 'exact', head: true }).in('status', ['active', 'assigned', 'en_route']),
        supabase.from('ambulances').select('id, status'),
        supabase.from('emergencies').select('created_at, resolved_at').eq('status', 'resolved').order('created_at', { ascending: false }).limit(100),
        supabase.from('blood_requests').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('emergencies').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('admin_logs').select('*').order('created_at', { ascending: false }).limit(5),
      ])

      const totalAmbulances = ambulancesData.data?.length || 0
      const availableAmbulances = ambulancesData.data?.filter(a => a.status === 'available').length || 0

      let avgResponseTime = 0
      if (resolvedEmergencies.data && resolvedEmergencies.data.length > 0) {
        const responseTimes = resolvedEmergencies.data
          .filter(e => e.created_at && e.resolved_at)
          .map(e => {
            const created = new Date(e.created_at).getTime()
            const resolved = new Date(e.resolved_at!).getTime()
            return Math.floor((resolved - created) / 1000)
          })
        avgResponseTime = Math.floor(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length / 60)
      }

      setStats({
        totalUsers: usersCount.count || 0,
        activeEmergencies: emergenciesCount.count || 0,
        availableAmbulances,
        totalAmbulances,
        avgResponseTime,
        activeBloodRequests: bloodRequestsCount.count || 0,
        systemUptime: '99.9%',
      })

      setRecentEmergencies(recentEmergenciesData.data || [])
      setRecentLogs(recentLogsData.data || [])
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 15000)
    return () => clearInterval(interval)
  }, [])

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">System Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchDashboardData}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={Users}
              color="#2563EB"
              trend="neutral"
            />
            <StatCard
              title="Active Emergencies"
              value={stats.activeEmergencies}
              icon={Siren}
              color="#DC2626"
              trend={stats.activeEmergencies > 0 ? 'up' : 'neutral'}
              trendValue={stats.activeEmergencies > 0 ? 'Active' : 'None'}
            />
            <StatCard
              title="Available Ambulances"
              value={`${stats.availableAmbulances}/${stats.totalAmbulances}`}
              icon={Truck}
              color="#059669"
              trend="neutral"
            />
            <StatCard
              title="Avg Response Time"
              value={`${stats.avgResponseTime} min`}
              icon={Clock}
              color="#D97706"
              trend="neutral"
            />
            <StatCard
              title="Active Blood Requests"
              value={stats.activeBloodRequests}
              icon={Droplets}
              color="#BE123C"
              trend="neutral"
            />
            <StatCard
              title="System Uptime"
              value={stats.systemUptime}
              icon={Server}
              color="#0891B2"
              trend="neutral"
            />
          </div>

          {/* Quick Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Emergencies */}
            <GlassCard>
              <h3 className="text-lg font-semibold text-slate-50 mb-4">Recent Emergencies</h3>
              {recentEmergencies.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Siren className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No recent emergencies</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentEmergencies.map((emergency) => (
                    <div key={emergency.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-slate-200">{emergency.type}</span>
                          {getSeverityBadge(emergency.severity)}
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(emergency.status)}
                          <span className="text-xs text-slate-500">{timeAgo(emergency.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Recent Activity */}
            <GlassCard>
              <h3 className="text-lg font-semibold text-slate-50 mb-4">Recent Activity</h3>
              {recentLogs.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No recent activity</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-200">{log.action}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="info" size="sm">{log.module}</Badge>
                          <span className="text-xs text-slate-500">{timeAgo(log.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>

          {/* Mini Map Preview */}
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-50">Live Map Preview</h3>
              <Button variant="outline" size="sm" icon={ArrowRight} onClick={() => {}}>
                Open Full Map
              </Button>
            </div>
            <div className="bg-slate-800/50 rounded-xl h-[300px] flex items-center justify-center border border-white/10">
              <div className="text-center text-slate-400">
                <Map className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Map preview - Full implementation requires map component</p>
              </div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  )
}
