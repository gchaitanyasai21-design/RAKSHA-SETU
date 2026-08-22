'use client'

import { useEffect, useRef } from 'react'
import { Circle, useMap } from 'react-leaflet'
import L from 'leaflet'

interface HeatmapLayerProps {
  heatmapData: [number, number, number][]
  show?: boolean
}

export const HeatmapLayer: React.FC<HeatmapLayerProps> = ({ heatmapData, show = true }) => {
  const map = useMap()
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!show || heatmapData.length === 0) {
      if (layerRef.current) {
        map.removeLayer(layerRef.current)
        layerRef.current = null
      }
      return
    }

    // Try to use leaflet.heat if available
    try {
      // @ts-ignore - leaflet.heat may not be in types
      if (L.heatLayer) {
        if (layerRef.current) {
          map.removeLayer(layerRef.current)
        }

        // @ts-ignore
        const heatLayer = L.heatLayer(heatmapData, {
          radius: 25,
          blur: 15,
          maxZoom: 17,
          max: 1.0,
          gradient: {
            0.0: 'blue',
            0.3: 'lime',
            0.5: 'yellow',
            0.7: 'orange',
            1.0: 'red',
          },
        })

        heatLayer.addTo(map)
        layerRef.current = heatLayer

        return () => {
          if (layerRef.current) {
            map.removeLayer(layerRef.current)
            layerRef.current = null
          }
        }
      }
    } catch (error) {
      console.log('leaflet.heat not available, using fallback CircleMarkers')
    }

    // Fallback: Use CircleMarkers
    if (layerRef.current) {
      map.removeLayer(layerRef.current)
    }

    const group = L.layerGroup()
    heatmapData.forEach(([lat, lng, intensity]) => {
      const radius = 30 + intensity * 50
      const color = intensity > 0.7 ? '#ef4444' : intensity > 0.4 ? '#f59e0b' : intensity > 0.2 ? '#10b981' : '#3b82f6'
      
      const circle = L.circle([lat, lng], {
        radius,
        color,
        fillColor: color,
        fillOpacity: 0.3,
        weight: 2,
      })

      group.addLayer(circle)
    })

    group.addTo(map)
    layerRef.current = group

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current)
        layerRef.current = null
      }
    }
  }, [heatmapData, show, map])

  return null
}

// Fallback component for individual heatmap points
export const HeatmapPoint: React.FC<{
  position: [number, number]
  intensity: number
}> = ({ position, intensity }) => {
  const radius = 30 + intensity * 50
  const color = intensity > 0.7 ? '#ef4444' : intensity > 0.4 ? '#f59e0b' : intensity > 0.2 ? '#10b981' : '#3b82f6'

  return (
    <Circle
      center={position}
      radius={radius}
      pathOptions={{
        color,
        fillColor: color,
        fillOpacity: 0.3,
        weight: 2,
      }}
    />
  )
}
