'use client'

import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { PoliceStation } from '@/types'

interface PoliceStationFinderProps {
  userLocation: [number, number] | null
}

export const PoliceStationFinder: React.FC<PoliceStationFinderProps> = ({
  userLocation,
}) => {
  const [policeStations, setPoliceStations] = useState<PoliceStation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPoliceStations()
  }, [])

  const fetchPoliceStations = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('police_stations')
        .select('*')
        .eq('is_active', true)

      if (error) {
        console.error('Error fetching police stations:', error)
        // Use demo data if fetch fails
        setPoliceStations(getDemoPoliceStations())
      } else {
        setPoliceStations(data || [])
      }
    } catch (error) {
      console.error('Error fetching police stations:', error)
      setPoliceStations(getDemoPoliceStations())
    } finally {
      setLoading(false)
    }
  }

  const getDemoPoliceStations = (): PoliceStation[] => {
    // Demo police stations around Vijayawada
    return [
      {
        id: '1',
        name: 'Vijayawada Central Police Station',
        address: 'MG Road, Vijayawada',
        latitude: 16.5062,
        longitude: 80.6480,
        phone: '0866-2420000',
        station_type: 'regular',
        is_active: true,
      },
      {
        id: '2',
        name: 'Women Police Station - Vijayawada',
        address: 'Bundar Road, Vijayawada',
        latitude: 16.5120,
        longitude: 80.6300,
        phone: '0866-2421111',
        station_type: 'women_helpdesk',
        is_active: true,
      },
      {
        id: '3',
        name: 'Cyber Crime Cell',
        address: 'Police Commissionerate, Vijayawada',
        latitude: 16.5100,
        longitude: 80.6500,
        phone: '0866-2422222',
        station_type: 'cyber_cell',
        is_active: true,
      },
      {
        id: '4',
        name: 'One Town Police Station',
        address: 'Near Railway Station, Vijayawada',
        latitude: 16.5180,
        longitude: 80.6350,
        phone: '0866-2423333',
        station_type: 'regular',
        is_active: true,
      },
      {
        id: '5',
        name: 'Two Town Police Station',
        address: 'Eluru Road, Vijayawada',
        latitude: 16.4950,
        longitude: 80.6650,
        phone: '0866-2424444',
        station_type: 'regular',
        is_active: true,
      },
    ]
  }

  // Calculate distance from user to station
  const calculateDistance = (
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number => {
    const R = 6371 // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLng = ((lng2 - lng1) * Math.PI) / 180
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const distance = R * c
    
    return distance
  }

  // Sort stations by distance from user
  const sortedStations = userLocation
    ? [...policeStations].sort((a, b) => {
        const distA = calculateDistance(
          userLocation[0],
          userLocation[1],
          a.latitude,
          a.longitude
        )
        const distB = calculateDistance(
          userLocation[0],
          userLocation[1],
          b.latitude,
          b.longitude
        )
        return distA - distB
      })
    : policeStations

  // Get station type badge color
  const getStationTypeColor = (type: string) => {
    switch (type) {
      case 'women_helpdesk':
        return 'bg-purple-600'
      case 'cyber_cell':
        return 'bg-blue-600'
      default:
        return 'bg-slate-600'
    }
  }

  // Get station type label
  const getStationTypeLabel = (type: string) => {
    switch (type) {
      case 'women_helpdesk':
        return 'Women Helpdesk'
      case 'cyber_cell':
        return 'Cyber Cell'
      default:
        return 'Regular'
    }
  }

  // Format distance
  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`
    }
    return `${distance.toFixed(1)}km`
  }

  // Create Google Maps navigation link
  const getNavigationLink = (station: PoliceStation) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        🚔 Nearest Police Stations
      </h3>

      {loading ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🔄</div>
          <p className="text-slate-400">Loading police stations...</p>
        </div>
      ) : (
        <>
          {/* Simple Map Placeholder */}
          <div className="h-[200px] rounded-xl overflow-hidden mb-4 border border-white/10 bg-slate-900 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 opacity-50" />
            <div className="text-center z-10">
              <div className="text-4xl mb-2">🗺️</div>
              <p className="text-slate-400 text-sm">Map view available</p>
              <p className="text-slate-500 text-xs mt-1">
                {sortedStations.length} stations found
              </p>
            </div>
          </div>

          {/* Station List */}
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {sortedStations.map((station) => {
              const distance = userLocation
                ? calculateDistance(
                    userLocation[0],
                    userLocation[1],
                    station.latitude,
                    station.longitude
                  )
                : null

              return (
                <div
                  key={station.id}
                  className={`bg-white/5 rounded-xl p-4 border ${
                    station.station_type === 'women_helpdesk'
                      ? 'border-purple-500/30'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-grow">
                      <h4 className="text-white font-bold">{station.name}</h4>
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium text-white ${getStationTypeColor(
                          station.station_type
                        )}`}
                      >
                        {getStationTypeLabel(station.station_type)}
                      </span>
                    </div>
                    {distance && (
                      <span className="text-green-400 font-bold text-sm">
                        {formatDistance(distance)}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-slate-400 text-sm mb-3">{station.address}</p>
                  
                  <div className="flex gap-2">
                    <a
                      href={`tel:${station.phone}`}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition-colors text-center"
                    >
                      📞 Call
                    </a>
                    <a
                      href={getNavigationLink(station)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors text-center"
                    >
                      🗺️ Navigate
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
