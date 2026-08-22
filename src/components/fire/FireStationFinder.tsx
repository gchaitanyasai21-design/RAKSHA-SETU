'use client'

import { useState, useEffect } from 'react'
import { MapPin, Phone, Navigation, RefreshCw, Building } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { FireStation } from '@/types'
import { haversineDistance, formatDistance } from '@/lib/utils'

interface FireStationWithDistance extends FireStation {
  distance?: number
}

interface FireStationFinderProps {
  userLocation: [number, number] | null
}

export const FireStationFinder: React.FC<FireStationFinderProps> = ({ userLocation }) => {
  const [stations, setStations] = useState<FireStationWithDistance[]>([])
  const [loading, setLoading] = useState(true)

  const fetchStations = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('fire_stations')
        .select('*')
        .eq('is_active', true)

      if (error) throw error

      // Sort by distance from user
      let sortedStations: FireStationWithDistance[] = data || []
      if (userLocation) {
        sortedStations = sortedStations
          .map(station => ({
            ...station,
            distance: haversineDistance(
              userLocation[0],
              userLocation[1],
              station.latitude,
              station.longitude
            ),
          }))
          .sort((a, b) => (a.distance || 0) - (b.distance || 0))
      }

      setStations(sortedStations)
    } catch (error) {
      console.error('Error fetching fire stations:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStations()
  }, [userLocation])

  const getGoogleMapsDirections = (station: FireStation) => {
    if (!userLocation) return '#'
    return `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}&origin=${userLocation[0]},${userLocation[1]}`
  }

  const getUnitAvailabilityColor = (available: number, total: number) => {
    const ratio = available / total
    if (ratio === 0) return 'text-red-400'
    if (ratio < 0.3) return 'text-amber-400'
    return 'text-emerald-400'
  }

  return (
    <div className="space-y-6">
      {/* Map */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-50">Nearby Fire Stations</h3>
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchStations}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <div className="bg-slate-800/50 rounded-xl h-[300px] flex items-center justify-center border border-white/10 relative overflow-hidden">
          {/* Placeholder for actual map */}
          <div className="text-center text-slate-400">
            <MapPin className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Fire Station Map</p>
            <p className="text-sm mt-2">
              {stations.length} station(s) available
            </p>
            <div className="mt-4 flex gap-2 justify-center">
              <Badge variant="info">🚒 Fire Stations</Badge>
              {userLocation && (
                <Badge variant="success">📍 Your Location</Badge>
              )}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Station List */}
      <div>
        <h3 className="text-lg font-semibold text-slate-50 mb-4">Fire Stations</h3>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : stations.length === 0 ? (
          <GlassCard>
            <div className="text-center py-8 text-slate-400">
              <Building className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No fire stations found</p>
            </div>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {stations.map((station, index) => {
              const distance = station.distance

              return (
                <GlassCard key={station.id} hover>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                      <Building className="w-6 h-6 text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-slate-200">{station.name}</h4>
                        {index === 0 && distance !== undefined && (
                          <Badge variant="success" size="sm">Nearest</Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mb-2">{station.address}</p>
                      <div className="flex items-center gap-3 text-sm">
                        {distance !== undefined && (
                          <Badge variant="info" size="sm">
                            {formatDistance(distance)} away
                          </Badge>
                        )}
                        <span className={`font-medium ${getUnitAvailabilityColor(station.units_available, station.units_total)}`}>
                          {station.units_available}/{station.units_total} units available
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <a href={`tel:${station.phone}`}>
                        <Button variant="success" size="sm" icon={Phone}>
                          Call
                        </Button>
                      </a>
                      <a
                        href={getGoogleMapsDirections(station)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm" icon={Navigation}>
                          Navigate
                        </Button>
                      </a>
                    </div>
                  </div>
                </GlassCard>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
