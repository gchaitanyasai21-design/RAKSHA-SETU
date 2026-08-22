'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useGeolocation } from '@/hooks/useGeolocation'
import { supabase } from '@/lib/supabase'
import { BackButton } from '@/components/ui/BackButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { DiscreetSOS } from '@/components/women/DiscreetSOS'
import { FakeCallSimulator } from '@/components/women/FakeCallSimulator'
import { LiveLocationBroadcast } from '@/components/women/LiveLocationBroadcast'
import { PoliceStationFinder } from '@/components/women/PoliceStationFinder'
import { TrustedContacts } from '@/components/women/TrustedContacts'
import { TrustedContact } from '@/types'

export default function WomenSafetyPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { location } = useGeolocation()
  
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([])
  const [contactsLoading, setContactsLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchTrustedContacts()
    }
  }, [user])

  const fetchTrustedContacts = async () => {
    try {
      setContactsLoading(true)
      const { data, error } = await supabase
        .from('trusted_contacts')
        .select('*')
        .eq('user_id', user?.id)
        .order('priority', { ascending: true })

      if (error) {
        console.error('Error fetching trusted contacts:', error)
        setTrustedContacts([])
      } else {
        setTrustedContacts(data || [])
      }
    } catch (error) {
      console.error('Error fetching trusted contacts:', error)
      setTrustedContacts([])
    } finally {
      setContactsLoading(false)
    }
  }

  const handleCallEnd = () => {
    // Call ended - could add additional logic here if needed
  }

  const userLocation = location
    ? ([location.lat, location.lng] as [number, number])
    : null

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <div className="p-4">
        <BackButton to="/home" />
        <div className="mt-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-2xl">
              🛡️
            </div>
            <div>
              <h1 className="text-3xl font-bold">Women Safety</h1>
              <p className="text-slate-400">
                Your safety tools — discreet, powerful, always ready
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Discreet SOS - Calculator Disguise */}
          <GlassCard>
            <DiscreetSOS
              userId={user?.id || ''}
              userLocation={userLocation}
              trustedContacts={trustedContacts}
            />
          </GlassCard>

          {/* Fake Call Simulator */}
          <GlassCard>
            <FakeCallSimulator onCallEnd={handleCallEnd} />
          </GlassCard>

          {/* Live Location Broadcast */}
          <GlassCard>
            <LiveLocationBroadcast
              userId={user?.id || ''}
              userLocation={userLocation}
              trustedContacts={trustedContacts}
            />
          </GlassCard>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Police Station Finder */}
          <GlassCard>
            <PoliceStationFinder userLocation={userLocation} />
          </GlassCard>

          {/* Trusted Contacts */}
          {!contactsLoading && (
            <GlassCard>
              <TrustedContacts
                userId={user?.id || ''}
                contacts={trustedContacts}
                onContactsChange={fetchTrustedContacts}
              />
            </GlassCard>
          )}
        </div>
      </div>

      {/* Safety Tips Card */}
      <div className="p-4">
        <GlassCard>
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                💡 Safety Tips
              </h3>
              <span className="text-slate-400 group-open:rotate-180 transition-transform">
                ▼
              </span>
            </summary>
            <div className="mt-4 space-y-3 text-slate-300">
              <div className="flex items-start gap-3">
                <span className="text-green-400">✓</span>
                <p>Keep your phone charged and carry a power bank</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-green-400">✓</span>
                <p>Share live location when walking alone at night</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-green-400">✓</span>
                <p>Save this page for quick access in emergencies</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-green-400">✓</span>
                <p>Use the fake call feature to exit uncomfortable situations</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-green-400">✓</span>
                <p>The calculator disguise lets you signal for help discreetly</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-green-400">✓</span>
                <p>Keep trusted contacts updated about your whereabouts</p>
              </div>
            </div>
          </details>
        </GlassCard>
      </div>
    </div>
  )
}
