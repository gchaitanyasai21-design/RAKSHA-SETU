'use client'

import { useState } from 'react'
import { Droplets, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useGeolocation } from '@/hooks/useGeolocation'
import { BackButton } from '@/components/ui/BackButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { RequestForm } from '@/components/blood/RequestForm'
import { DonorFinder } from '@/components/blood/DonorFinder'
import { DonorRegistration } from '@/components/blood/DonorRegistration'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

type TabType = 'request' | 'find' | 'register'

export default function BloodPage() {
  const { user, loading: authLoading } = useAuth()
  const { location, loading: locationLoading } = useGeolocation()
  const [activeTab, setActiveTab] = useState<TabType>('request')
  const [showCompatibility, setShowCompatibility] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  if (authLoading || locationLoading) {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <BackButton />
          <div className="mt-4">
            <h1 className="text-3xl font-bold text-slate-50 flex items-center gap-3">
              <Droplets className="w-8 h-8 text-rose-500" />
              Blood Donation Network
            </h1>
            <p className="text-slate-400 mt-2">
              Find donors, request blood, or register to save lives
            </p>
          </div>
        </div>

        {/* Tab Bar */}
        <GlassCard className="mb-6">
          <div className="flex gap-2">
            {[
              { id: 'request' as TabType, label: 'Request Blood' },
              { id: 'find' as TabType, label: 'Find Donors' },
              { id: 'register' as TabType, label: 'Register as Donor' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Tab Content */}
        <div className="mb-6">
          {activeTab === 'request' && (
            <RequestForm
              userId={user.id}
              userLocation={location ? [location.lat, location.lng] : null}
              onRequestCreated={handleRefresh}
            />
          )}
          {activeTab === 'find' && (
            <DonorFinder userLocation={location ? [location.lat, location.lng] : null} />
          )}
          {activeTab === 'register' && (
            <DonorRegistration
              userId={user.id}
              userLocation={location ? [location.lat, location.lng] : null}
            />
          )}
        </div>

        {/* Blood Compatibility Quick Reference */}
        <GlassCard>
          <button
            onClick={() => setShowCompatibility(!showCompatibility)}
            className="w-full flex items-center justify-between p-4"
          >
            <div className="flex items-center gap-3">
              <Droplets className="w-5 h-5 text-rose-500" />
              <span className="font-medium text-slate-200">Blood Compatibility Quick Reference</span>
            </div>
            {showCompatibility ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {showCompatibility && (
            <div className="p-4 pt-0 border-t border-white/10 mt-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-2 px-3 text-slate-400 font-medium">Blood Type</th>
                      <th className="text-left py-2 px-3 text-slate-400 font-medium">Can Donate To</th>
                      <th className="text-left py-2 px-3 text-slate-400 font-medium">Can Receive From</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">O-</Badge></td>
                      <td className="py-2 px-3 text-slate-300">All types (Universal Donor)</td>
                      <td className="py-2 px-3 text-slate-300">O- only</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">O+</Badge></td>
                      <td className="py-2 px-3 text-slate-300">O+, A+, B+, AB+</td>
                      <td className="py-2 px-3 text-slate-300">O+, O-</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">A-</Badge></td>
                      <td className="py-2 px-3 text-slate-300">A+, A-, AB+, AB-</td>
                      <td className="py-2 px-3 text-slate-300">A-, O-</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">A+</Badge></td>
                      <td className="py-2 px-3 text-slate-300">A+, AB+</td>
                      <td className="py-2 px-3 text-slate-300">A+, A-, O+, O-</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">B-</Badge></td>
                      <td className="py-2 px-3 text-slate-300">B+, B-, AB+, AB-</td>
                      <td className="py-2 px-3 text-slate-300">B-, O-</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">B+</Badge></td>
                      <td className="py-2 px-3 text-slate-300">B+, AB+</td>
                      <td className="py-2 px-3 text-slate-300">B+, B-, O+, O-</td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">AB-</Badge></td>
                      <td className="py-2 px-3 text-slate-300">AB+, AB-</td>
                      <td className="py-2 px-3 text-slate-300">A-, B-, AB-, O-</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3"><Badge variant="danger" size="sm">AB+</Badge></td>
                      <td className="py-2 px-3 text-slate-300">AB+ only</td>
                      <td className="py-2 px-3 text-slate-300">All types (Universal Recipient)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
                  <p className="text-sm text-emerald-300">
                    <strong>Universal Donor:</strong> O- can donate to all blood types
                  </p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                  <p className="text-sm text-blue-300">
                    <strong>Universal Recipient:</strong> AB+ can receive from all blood types
                  </p>
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
