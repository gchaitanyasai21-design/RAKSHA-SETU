'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { DashboardView } from '@/components/admin/DashboardView'
import { LiveMapView } from '@/components/admin/LiveMapView'
import { EmergencyTable } from '@/components/admin/EmergencyTable'
import { SignalTable } from '@/components/admin/SignalTable'
import { UserTable } from '@/components/admin/UserTable'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Truck, Droplets, Flame, FileText } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [activeView, setActiveView] = useState('dashboard')

  useEffect(() => {
    if (!authLoading && user && user.role !== 'admin') {
      toast.error('Access denied. Admin privileges required.')
      router.push('/home')
    }
  }, [user, authLoading, router])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    return null
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />
      case 'live-map':
        return <LiveMapView />
      case 'emergencies':
        return <EmergencyTable />
      case 'ambulances':
        return <AmbulanceList />
      case 'signals':
        return <SignalTable />
      case 'blood':
        return <BloodRequestsList />
      case 'fire':
        return <FireAlertsList />
      case 'users':
        return <UserTable />
      case 'logs':
        return <AdminLogsList />
      default:
        return <DashboardView />
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950">
      <AdminSidebar activeView={activeView} onViewChange={setActiveView} />
      <main className="flex-1 ml-64 p-6">
        {renderView()}
      </main>
    </div>
  )
}

// Simple placeholder components for views that don't have full implementations yet
function AmbulanceList() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Ambulance Management</h1>
        <p className="text-slate-400 text-sm mt-1">Manage ambulance fleet and status</p>
      </div>
      <GlassCard>
        <div className="text-center py-12 text-slate-400">
          <Truck className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Ambulance management - Full implementation coming soon</p>
        </div>
      </GlassCard>
    </div>
  )
}

function BloodRequestsList() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Blood Requests</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor and manage blood donation requests</p>
      </div>
      <GlassCard>
        <div className="text-center py-12 text-slate-400">
          <Droplets className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Blood requests management - Full implementation coming soon</p>
        </div>
      </GlassCard>
    </div>
  )
}

function FireAlertsList() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Fire Alerts</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor fire emergency alerts and responses</p>
      </div>
      <GlassCard>
        <div className="text-center py-12 text-slate-400">
          <Flame className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Fire alerts management - Full implementation coming soon</p>
        </div>
      </GlassCard>
    </div>
  )
}

function AdminLogsList() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const { data, error } = await supabase
          .from('admin_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)

        if (error) throw error
        setLogs(data || [])
      } catch (error) {
        console.error('Error fetching logs:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLogs()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">System Logs</h1>
        <p className="text-slate-400 text-sm mt-1">Admin activity and system events</p>
      </div>
      <GlassCard>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No system logs found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Action</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Module</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Target</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-sm text-slate-300">{log.action}</td>
                    <td className="py-3 px-4 text-sm text-slate-400">{log.module}</td>
                    <td className="py-3 px-4 text-sm text-slate-400 font-mono">{log.target_id?.slice(0, 8) || '-'}</td>
                    <td className="py-3 px-4 text-sm text-slate-400">{new Date(log.created_at).toLocaleString()}</td>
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
