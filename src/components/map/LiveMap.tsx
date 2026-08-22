'use client'

import React, { useRef, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, CircleMarker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapProps } from './DynamicMap'

// Fix default Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Create custom icons using L.divIcon
const createCustomIcon = (emoji: string, color: string, size: number = 32) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: ${size * 0.5}px;
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    ">${emoji}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

const userIcon = createCustomIcon('📍', '#3b82f6', 32)
const ambulanceIcon = createCustomIcon('🚑', '#ef4444', 32)
const hospitalIcon = createCustomIcon('🏥', '#10b981', 32)
const policeIcon = createCustomIcon('🚔', '#3b82f6', 32)
const fireStationIcon = createCustomIcon('🚒', '#f97316', 32)
const childIcon = createCustomIcon('👶', '#8b5cf6', 32)
const donorIcon = createCustomIcon('🩸', '#ef4444', 28)
const emergencyIcon = createCustomIcon('⚠️', '#ef4444', 36)

// Map click handler component
const MapClickHandler: React.FC<{ onMapClick?: (lat: number, lng: number) => void }> = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng)
      }
    },
  })
  return null
}

const LiveMapInner: React.FC<MapProps> = (props) => {
  const propsRef = useRef(props)
  propsRef.current = props

  return (
    <MapContainer
      center={props.center}
      zoom={props.zoom || 14}
      className={props.className || 'rounded-2xl'}
      zoomControl={false}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* User Location */}
      {props.userLocation && (
        <Marker position={props.userLocation} icon={userIcon}>
          <Popup>📍 Your Location</Popup>
        </Marker>
      )}

      {/* Ambulance Location */}
      {props.ambulanceLocation && (
        <Marker position={props.ambulanceLocation} icon={ambulanceIcon}>
          <Popup>🚑 Ambulance En Route</Popup>
        </Marker>
      )}

      {/* Hospitals */}
      {props.hospitals?.map((hospital) => (
        <Marker
          key={hospital.id}
          position={[hospital.lat, hospital.lng]}
          icon={hospitalIcon}
          eventHandlers={{
            click: () => {
              if (props.onHospitalSelect) {
                props.onHospitalSelect(hospital.id)
              }
            },
          }}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-bold">{hospital.name}</div>
              <div>Beds: {hospital.beds}</div>
              {hospital.trauma_level && <div>Trauma Level: {hospital.trauma_level}</div>}
              {hospital.phone && <div>Phone: {hospital.phone}</div>}
              <div className="text-blue-400 mt-1">Click to select</div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Traffic Signals */}
      {props.signals?.map((signal) => {
        const color = signal.is_crossed 
          ? '#6b7280' 
          : signal.state === 'green' 
            ? '#10b981' 
            : signal.state === 'red' 
              ? '#ef4444' 
              : '#f59e0b'
        
        return (
          <Circle
            key={signal.id}
            center={[signal.lat, signal.lng]}
            radius={50}
            pathOptions={{
              color,
              fillColor: color,
              fillOpacity: 0.6,
            }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-bold">{signal.name}</div>
                <div>State: {signal.state.toUpperCase()}</div>
                <div>Crossed: {signal.is_crossed ? 'Yes' : 'No'}</div>
              </div>
            </Popup>
          </Circle>
        )
      })}

      {/* Police Stations */}
      {props.policeStations?.map((station) => (
        <Marker
          key={station.id}
          position={[station.lat, station.lng]}
          icon={policeIcon}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-bold">{station.name}</div>
              {station.phone && <div>Phone: {station.phone}</div>}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Fire Stations */}
      {props.fireStations?.map((station) => (
        <Marker
          key={station.id}
          position={[station.lat, station.lng]}
          icon={fireStationIcon}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-bold">{station.name}</div>
              {station.phone && <div>Phone: {station.phone}</div>}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Blood Donors */}
      {props.donors?.map((donor) => (
        <Marker
          key={donor.id}
          position={[donor.lat, donor.lng]}
          icon={donorIcon}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-bold">Blood Donor</div>
              <div>Group: {donor.blood_group}</div>
              {donor.score !== undefined && (
                <div>Match Score: {Math.round(donor.score * 100)}%</div>
              )}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Child Location */}
      {props.childLocation && (
        <Marker position={props.childLocation} icon={childIcon}>
          <Popup>👶 Child Location</Popup>
        </Marker>
      )}

      {/* Safe Zones */}
      {props.safeZones?.map((zone) => (
        <Circle
          key={zone.id}
          center={[zone.lat, zone.lng]}
          radius={zone.radius}
          pathOptions={{
            color: '#3b82f6',
            fillColor: '#3b82f6',
            fillOpacity: 0.1,
            dashArray: '10, 10',
          }}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-bold">{zone.name}</div>
              <div>Radius: {zone.radius}m</div>
            </div>
          </Popup>
        </Circle>
      ))}

      {/* Route Points */}
      {props.routePoints && props.routePoints.length > 0 && (
        <Polyline
          positions={props.routePoints}
          pathOptions={{
            color: '#3b82f6',
            weight: 4,
            dashArray: '10, 10',
            opacity: 0.8,
          }}
        />
      )}

      {/* Emergency Markers */}
      {props.emergencyMarkers?.map((marker) => {
        const severitySize = marker.severity === 'CRITICAL' ? 100 : marker.severity === 'URGENT' ? 75 : 50
        return (
          <Circle
            key={marker.id}
            center={[marker.lat, marker.lng]}
            radius={severitySize}
            pathOptions={{
              color: '#ef4444',
              fillColor: '#ef4444',
              fillOpacity: 0.4,
              className: 'animate-pulse',
            }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-bold">Emergency</div>
                <div>Severity: {marker.severity}</div>
              </div>
            </Popup>
          </Circle>
        )
      })}

      {/* Map Click Handler */}
      <MapClickHandler onMapClick={props.onMapClick} />
    </MapContainer>
  )
}

export const LiveMap = React.memo(LiveMapInner)
