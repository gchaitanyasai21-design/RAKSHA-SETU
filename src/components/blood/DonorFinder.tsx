'use client'

import { useState, useEffect } from 'react'
import { Map, RefreshCw, Building, Droplets } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { DonorCard } from './DonorCard'
import { BloodDonor, BloodBank, DonorScore, BloodGroup } from '@/types'
import { BLOOD_GROUPS } from '@/lib/constants'
import { scoreDonors } from '@/lib/ai/bloodMatch'

interface DonorFinderProps {
  userLocation: [number, number] | null
}

export const DonorFinder: React.FC<DonorFinderProps> = ({ userLocation }) => {
  const [donors, setDonors] = useState<BloodDonor[]>([])
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>([])
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'all'>('all')
  const [scoredDonors, setScoredDonors] = useState<DonorScore[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [donorsData, bloodBanksData] = await Promise.all([
        supabase.from('blood_donors').select('*').eq('is_available', true),
        supabase.from('blood_banks').select('*').eq('is_active', true),
      ])

      setDonors(donorsData.data || [])
      setBloodBanks(bloodBanksData.data || [])
    } catch (error) {
      console.error('Error fetching donor data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (selectedGroup !== 'all' && userLocation && donors.length > 0) {
      const scored = scoreDonors(
        selectedGroup,
        userLocation[0],
        userLocation[1],
        donors
      )
      setScoredDonors(scored)
    } else {
      setScoredDonors([])
    }
  }, [selectedGroup, userLocation, donors])

  const getFilteredDonors = () => {
    if (selectedGroup === 'all') {
      return donors
    }
    // Return donors sorted by score
    const scoredDonorIds = scoredDonors.map(sd => sd.donor_id)
    return donors
      .filter(d => scoredDonorIds.includes(d.id))
      .sort((a, b) => {
        const aScore = scoredDonors.find(sd => sd.donor_id === a.id)?.score || 0
        const bScore = scoredDonors.find(sd => sd.donor_id === b.id)?.score || 0
        return bScore - aScore
      })
  }

  const filteredDonors = getFilteredDonors()

  return (
    <div className="space-y-6">
      {/* Blood Group Filter */}
      <GlassCard>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedGroup('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              selectedGroup === 'all'
                ? 'bg-red-600 text-white'
                : 'bg-white/10 text-slate-400 hover:bg-white/20'
            }`}
          >
            All
          </button>
          {BLOOD_GROUPS.map((group) => (
            <button
              key={group}
              onClick={() => setSelectedGroup(group)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedGroup === group
                  ? 'bg-red-600 text-white'
                  : 'bg-white/10 text-slate-400 hover:bg-white/20'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Map */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-50">Donor Map</h3>
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchData}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <div className="bg-slate-800/50 rounded-xl h-[350px] flex items-center justify-center border border-white/10 relative overflow-hidden">
          {/* Placeholder for actual map */}
          <div className="text-center text-slate-400">
            <Map className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Interactive Map</p>
            <p className="text-sm mt-2">
              {filteredDonors.length} donor(s) • {bloodBanks.length} blood bank(s)
            </p>
            <div className="mt-4 flex gap-2 justify-center">
              <Badge variant="danger">🩸 Donors</Badge>
              <Badge variant="info">🏥 Blood Banks</Badge>
            </div>
          </div>
          
          {/* User location indicator */}
          {userLocation && (
            <div className="absolute bottom-4 left-4 bg-blue-500/20 border border-blue-500/30 rounded-lg px-3 py-2">
              <div className="flex items-center gap-2 text-sm text-blue-400">
                <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
                <span>Your Location</span>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Results */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-50">
            {selectedGroup === 'all' 
              ? `${filteredDonors.length} donors available`
              : `Found ${scoredDonors.length} compatible donors for ${selectedGroup}`
            }
          </h3>
          {selectedGroup !== 'all' && scoredDonors.length > 0 && (
            <Badge variant="success" size="sm">
              AI Match Enabled
            </Badge>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredDonors.length === 0 ? (
          <GlassCard>
            <div className="text-center py-8 text-slate-400">
              <Droplets className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No donors found</p>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {filteredDonors.map((donor) => {
              const score = scoredDonors.find(sd => sd.donor_id === donor.id)
              return (
                <DonorCard
                  key={donor.id}
                  donor={donor}
                  score={score}
                  userLocation={userLocation}
                />
              )
            })}
          </div>
        )}
      </div>

      {/* Blood Banks */}
      <div>
        <h3 className="text-lg font-semibold text-slate-50 mb-4">Nearby Blood Banks</h3>
        {bloodBanks.length === 0 ? (
          <GlassCard>
            <div className="text-center py-8 text-slate-400">
              <Building className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No blood banks found</p>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bloodBanks.map((bank) => (
              <GlassCard key={bank.id} hover>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Building className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-slate-200 truncate">{bank.name}</h4>
                    <p className="text-sm text-slate-400 truncate">{bank.address}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="info" size="sm">{bank.phone}</Badge>
                      <div className="flex gap-1">
                        {bank.available_groups.slice(0, 3).map((group) => (
                          <Badge key={group} variant="danger" size="sm">{group}</Badge>
                        ))}
                        {bank.available_groups.length > 3 && (
                          <Badge variant="default" size="sm">+{bank.available_groups.length - 3}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
