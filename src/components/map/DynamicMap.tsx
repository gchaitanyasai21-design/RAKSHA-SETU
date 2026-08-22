'use client'

import dynamic from 'next/dynamic'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export interface MapProps {
  center: [number, number]
  zoom?: number
  className?: string
  userLocation?: [number, number] | null
  ambulanceLocation?: [number, number] | null
  hospitals?: Array<{
    id: string
    name: string
    lat: number
    lng: number
    beds: number
    trauma_level?: number
    phone?: string
  }>
  signals?: Array<{
    id: string
    name: string
    lat: number
    lng: number
    state: string
    is_crossed: boolean
  }>
  policeStations?: Array<{
    id: string
    name: string
    lat: number
    lng: number
    phone?: string
  }>
  fireStations?: Array<{
    id: string
    name: string
    lat: number
    lng: number
    phone?: string
  }>
  donors?: Array<{
    id: string
    blood_group: string
    lat: number
    lng: number
    score?: number
  }>
  childLocation?: [number, number] | null
  safeZones?: Array<{
    id: string
    name: string
    lat: number
    lng: number
    radius: number
  }>
  routePoints?: [number, number][]
  emergencyMarkers?: Array<{
    id: string
    lat: number
    lng: number
    severity: string
  }>
  heatmapData?: [number, number, number][]
  showHeatmap?: boolean
  onHospitalSelect?: (id: string) => void
  onMapClick?: (lat: number, lng: number) => void
}

const LiveMap = dynamic(() => import('./LiveMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] bg-slate-900 rounded-2xl flex items-center justify-center">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="text-slate-400 mt-4">Loading map...</p>
      </div>
    </div>
  ),
})

export const DynamicMap: React.FC<MapProps> = (props) => {
  return <LiveMap {...props} />
}
