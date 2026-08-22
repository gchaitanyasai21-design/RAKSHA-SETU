'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { Shield, LayoutDashboard, Map, Siren, Truck, TrafficCone, Droplets, Flame, Users, FileText, ArrowLeft } from 'lucide-react'

interface AdminSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
}

interface NavItem {
  id: string
  label: string
  icon: React.ElementType
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'live-map', label: 'Live Map', icon: Map },
  { id: 'emergencies', label: 'Emergencies', icon: Siren },
  { id: 'ambulances', label: 'Ambulances', icon: Truck },
  { id: 'signals', label: 'Traffic Signals', icon: TrafficCone },
  { id: 'blood', label: 'Blood Requests', icon: Droplets },
  { id: 'fire', label: 'Fire Alerts', icon: Flame },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'logs', label: 'System Logs', icon: FileText },
]

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeView, onViewChange }) => {
  const router = useRouter()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900/80 border-r border-white/10 backdrop-blur-xl flex flex-col z-40">
      {/* Top Section */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3 mb-1">
          <Shield className="w-8 h-8 text-red-500" />
          <h1 className="text-lg font-bold text-slate-50">RAKSHA-SETU</h1>
        </div>
        <p className="text-xs text-slate-500 uppercase tracking-wider">Command Center</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-3 transition-all duration-200 ${
                isActive
                  ? 'bg-white/10 border-l-2 border-blue-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-6 border-t border-white/10">
        <button
          onClick={() => router.push('/home')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>
        <p className="text-xs text-slate-600">v1.0.0</p>
      </div>
    </aside>
  )
}
