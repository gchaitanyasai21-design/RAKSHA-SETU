'use client'

import { useState, useEffect } from 'react'
import { Map, RefreshCw, Layers } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Ambulance, Emergency, Hospital, TrafficSignal, PoliceStation, FireStation } from '@/types'

interface LayerState {
  ambulances: boolean
  emergencies: boolean
  hospitals: boolean
  signals: boolean
  police: boolean
  fire: boolean
  heatmap: boolean
}

export const LiveMapView: React.FC = () => {
  const [layers, setLayers] = useState<LayerState>({
    ambulances: true,
    emergencies: true,
    hospitals: true,
    signals: true,
    police: false,
    fire: false,
    heatmap: false,
  })

  const [data, setData] = useState({
    ambulances: [] as Ambulance[],
    emergencies: [] as Emergency[],
    hospitals: [] as Hospital[],
    signals: [] as TrafficSignal[],
    police: [] as PoliceStation[],
    fire: [] as FireStation[],
  })

  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchMapData = async () => {
    try {
      const [
        ambulancesData,
        emergenciesData,
        hospitalsData,
        signalsData,
        policeData,
        fireData,
      ] = await Promise.all([
        supabase.from('ambulances').select('*'),
        supabase.from('emergencies').select('*').in('status', ['active', 'assigned', 'en_route']),
        supabase.from('hospitals').select('*').eq('is_active', true),
        supabase.from('traffic_signals').select('*').eq('is_active', true),
        supabase.from('police_stations').select('*').eq('is_active', true),
        supabase.from('fire_stations').select('*').eq('is_active', true),
      ])

      setData({
        ambulances: ambulancesData.data || [],
        emergencies: emergenciesData.data || [],
        hospitals: hospitalsData.data || [],
        signals: signalsData.data || [],
        police: policeData.data || [],
        fire: fireData.data || [],
      })

      setLastUpdated(new Date())
    } catch (error) {
      console.error('Error fetching map data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMapData()
    const interval = setInterval(fetchMapData, 10000)
    return () => clearInterval(interval)
  }, [])

  const toggleLayer = (layer: keyof LayerState) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }))
  }

  const getVisibleCount = () => {
    let count = 0
    if (layers.ambulances) count += data.ambulances.length
    if (layers.emergencies) count += data.emergencies.length
    if (layers.hospitals) count += data.hospitals.length
    if (layers.signals) count += data.signals.length
    if (layers.police) count += data.police.length
    if (layers.fire) count += data.fire.length
    return count
  }

  return (
    <div className="relative h-[calc(100vh-2rem)]">
      {/* Map Container */}
      <div className="absolute inset-0 bg-slate-800/50 border border-white/10 rounded-xl overflow-hidden">
        {/* Placeholder for actual map component */}
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center text-slate-400">
            <Map className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Live Map</p>
            <p className="text-sm mt-2">Interactive map with real-time entity tracking</p>
            <div className="mt-4 flex gap-2 justify-center">
              <Badge variant="info">Leaflet Integration Required</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Layer Control Panel */}
      <div className="absolute top-4 right-4 z-10">
        <GlassCard className="w-72">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-slate-400" />
              <h3 className="font-semibold text-slate-50">Map Layers</h3>
            </div>
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchMapData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-3">
            {/* Layer Toggles */}
            {[
              { key: 'ambulances' as const, label: 'Ambulances', icon: '🚑', default: true },
              { key: 'emergencies' as const, label: 'Emergencies', icon: '⚠️', default: true },
              { key: 'hospitals' as const, label: 'Hospitals', icon: '🏥', default: true },
              { key: 'signals' as const, label: 'Traffic Signals', icon: '🚦', default: true },
              { key: 'police' as const, label: 'Police Stations', icon: '🚔', default: false },
              { key: 'fire' as const, label: 'Fire Stations', icon: '🚒', default: false },
              { key: 'heatmap' as const, label: 'Heatmap', icon: '🔥', default: false },
            ].map((layer) => (
              <button
                key={layer.key}
                onClick={() => toggleLayer(layer.key)}
                className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                  layers[layer.key]
                    ? 'bg-white/10 border border-white/20'
                    : 'bg-white/5 border border-transparent hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{layer.icon}</span>
                  <span className="text-sm text-slate-200">{layer.label}</span>
                </div>
                <div className={`w-10 h-6 rounded-full transition-colors ${
                  layers[layer.key] ? 'bg-blue-500' : 'bg-slate-600'
                }`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    layers[layer.key] ? 'translate-x-5' : 'translate-x-1'
                  } mt-1`} />
                </div>
              </button>
            ))}
          </div>

          {/* Entity Counts */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="text-xs text-slate-400 flex flex-wrap gap-2">
              {layers.ambulances && <span>{data.ambulances.length} ambulances</span>}
              {layers.emergencies && <span>• {data.emergencies.length} emergencies</span>}
              {layers.hospitals && <span>• {data.hospitals.length} hospitals</span>}
              {layers.signals && <span>• {data.signals.length} signals</span>}
              {layers.police && <span>• {data.police.length} police</span>}
              {layers.fire && <span>• {data.fire.length} fire</span>}
            </div>
            <div className="text-xs text-slate-500 mt-2">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Heatmap Legend (shown when heatmap is enabled) */}
      {layers.heatmap && (
        <div className="absolute bottom-4 left-4 z-10">
          <GlassCard className="p-4">
            <h4 className="text-sm font-semibold text-slate-50 mb-2">Heatmap Legend</h4>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-4 h-4 rounded-full bg-red-500" />
              <span>High Density</span>
              <div className="w-4 h-4 rounded-full bg-yellow-500 ml-2" />
              <span>Medium</span>
              <div className="w-4 h-4 rounded-full bg-green-500 ml-2" />
              <span>Low</span>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
