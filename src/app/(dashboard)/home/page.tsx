'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, LogOut, Ambulance, Users, Heart, HeartHandshake, ShieldCheck, Flame, Siren, Activity, Zap } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useGeolocation } from '@/hooks/useGeolocation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatCard } from '@/components/ui/StatCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { USER_ROLES } from '@/lib/constants'
import toast from 'react-hot-toast'

export default function HomePage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const { location } = useGeolocation()
  const [stats, setStats] = useState({
    activeEmergencies: 0,
    availableAmbulances: 0,
    systemStatus: 'Online',
  })
  const [statsLoading, setStatsLoading] = useState(true)

  const fetchStats = async () => {
    try {
      const [emergenciesCount, ambulancesCount] = await Promise.all([
        supabase.from('emergencies').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('ambulances').select('id', { count: 'exact', head: true }).eq('status', 'available'),
      ])

      setStats({
        activeEmergencies: emergenciesCount.count || 0,
        availableAmbulances: ambulancesCount.count || 0,
        systemStatus: 'Online',
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && user) {
      fetchStats()
    }
  }, [authLoading, user])

  useEffect(() => {
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = async () => {
    await signOut()
    router.push('/login')
  }

  const getRoleIcon = (role: string) => {
    const roleObj = USER_ROLES.find(r => r.value === role)
    return roleObj?.emoji || '👤'
  }

  const modules = [
    {
      id: 'emergency',
      title: 'Emergency SOS',
      description: 'Immediate emergency response with AI triage and green corridor',
      icon: Ambulance,
      color: '#DC2626',
      route: '/emergency',
    },
    {
      id: 'family',
      title: 'Family Safety',
      description: 'Real-time family tracking with safe zone geofencing',
      icon: Users,
      color: '#2563EB',
      route: '/family',
    },
    {
      id: 'blood',
      title: 'Blood Donation',
      description: 'Find blood donors and banks with AI-powered matching',
      icon: Heart,
      color: '#BE123C',
      route: '/blood',
    },
    {
      id: 'elderly',
      title: 'Elderly Care',
      description: 'Accessible SOS with voice detection and medicine reminders',
      icon: HeartHandshake,
      color: '#CA8A04',
      route: '/elderly',
    },
    {
      id: 'women',
      title: 'Women Safety',
      description: 'Discreet SOS, fake calls, and safe route navigation',
      icon: ShieldCheck,
      color: '#9333EA',
      route: '/women',
    },
    {
      id: 'fire',
      title: 'Fire Emergency',
      description: 'Fire alerts, station finder, and evacuation guidance',
      icon: Flame,
      color: '#EA580C',
      route: '/fire',
    },
  ]

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/5 border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-red-500" />
            <h1 className="text-xl font-bold text-slate-50">RAKSHA-SETU</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-300">Welcome, {user.name}</span>
              <Badge variant="info" size="sm">
                {getRoleIcon(user.role)} {user.role}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={LogOut}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Quick Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard
            title="Active Emergencies"
            value={statsLoading ? '...' : stats.activeEmergencies}
            icon={Activity}
            color="#DC2626"
            trend="neutral"
          />
          <StatCard
            title="Available Ambulances"
            value={statsLoading ? '...' : stats.availableAmbulances}
            icon={Ambulance}
            color="#059669"
            trend="neutral"
          />
          <StatCard
            title="System Status"
            value={stats.systemStatus}
            icon={Zap}
            color="#2563EB"
            trend="neutral"
          />
        </div>

        {/* Module Grid */}
        <div className="mb-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-50 mb-2">Safety Modules</h2>
            <p className="text-slate-400">Select a module to continue</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <GlassCard
                key={module.id}
                hover
                onClick={() => router.push(module.route)}
                className="group"
              >
                <div className="flex flex-col h-full">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${module.color}20` }}
                  >
                    <module.icon
                      className="w-6 h-6"
                      style={{ color: module.color }}
                    />
                  </div>
                  <h3 className="text-xl font-bold text-slate-50 mb-2 group-hover:text-white transition-colors">
                    {module.title}
                  </h3>
                  <p className="text-sm text-slate-400 mb-4 flex-grow">
                    {module.description}
                  </p>
                  <div
                    className="text-sm font-medium"
                    style={{ color: module.color }}
                  >
                    Open →
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Admin Panel Card */}
        {user.role === 'admin' && (
          <GlassCard
            hover
            onClick={() => router.push('/admin')}
            className="bg-cyan-500/5 border-cyan-500/20"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Shield className="w-6 h-6 text-cyan-400" />
              </div>
              <div className="flex-grow">
                <h3 className="text-xl font-bold text-slate-50 mb-1">Admin Command Center</h3>
                <p className="text-sm text-slate-400">
                  Access the full system dashboard, live map, and controls
                </p>
              </div>
              <div className="text-cyan-400 font-medium">
                Access →
              </div>
            </div>
          </GlassCard>
        )}
      </div>

      {/* Universal SOS FAB */}
      <button
        onClick={() => router.push('/emergency')}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg shadow-red-600/50 hover:shadow-red-600/70 transition-all duration-300 z-50 sos-pulse"
      >
        <Siren className="w-8 h-8" />
      </button>
    </div>
  )
}
