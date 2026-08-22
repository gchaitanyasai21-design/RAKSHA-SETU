'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useGeolocation } from '@/hooks/useGeolocation'
import { useToast } from '@/hooks/useToast'
import { DynamicMap } from '@/components/map/DynamicMap'
import { LeftPanel } from '@/components/emergency/LeftPanel'
import { RightPanel } from '@/components/emergency/RightPanel'
import { ToastContainer } from '@/components/ui/Toast'
import { supabase } from '@/lib/supabase'
import {
  Ambulance,
  Hospital,
  TrafficSignal,
  TriageResult,
  EmergencyStatus,
} from '@/types'
import {
  updateSignalStates,
  simulateAmbulanceMovement,
  hasAmbulanceArrived,
} from '@/lib/ai/signalPreemption'
import {
  findNearest,
  generateRoutePoints,
  calculateETA,
  formatDistance,
  haversineDistance,
} from '@/lib/utils'
import { DEFAULT_CENTER, AMBULANCE_MOVE_INTERVAL, AMBULANCE_STEP_SIZE } from '@/lib/constants'

export default function EmergencyPage() {
  const { location, error: locationError } = useGeolocation()
  const { toasts, showToast, removeToast } = useToast()

  const [emergencyActive, setEmergencyActive] = useState(false)
  const [emergencyId, setEmergencyId] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [ambulance, setAmbulance] = useState<Ambulance | null>(null)
  const [ambulancePosition, setAmbulancePosition] = useState<[number, number] | null>(null)
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [selectedHospitalId, setSelectedHospitalId] = useState<string | null>(null)
  const [signals, setSignals] = useState<TrafficSignal[]>([])
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null)
  const [routePoints, setRoutePoints] = useState<[number, number][]>([])
  const [eta, setEta] = useState<number | null>(null)
  const [distance, setDistance] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)

  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const emergencyStartTimeRef = useRef<number | null>(null)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    if (location) {
      setUserLocation([location.lat, location.lng])
    }
  }, [location])

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      const [hospitalsData, signalsData, ambulancesData] = await Promise.all([
        supabase.from('hospitals').select('*').eq('is_active', true),
        supabase.from('traffic_signals').select('*'),
        supabase.from('ambulances').select('*').eq('status', 'available'),
      ])

      if (hospitalsData.error) throw hospitalsData.error
      if (signalsData.error) throw signalsData.error
      if (ambulancesData.error) throw ambulancesData.error

      setHospitals(hospitalsData.data || [])
      setSignals(signalsData.data || [])
    } catch (error) {
      console.error('Error fetching initial data:', error)
      showToast('Failed to load emergency data', 'error')
    }
  }

  const handleSOSActivate = async () => {
    if (!userLocation) {
      showToast('Please enable location services', 'error')
      return
    }

    try {
      emergencyStartTimeRef.current = Date.now()

      const { data: emergencyData, error: emergencyError } = await supabase
        .from('emergencies')
        .insert({
          user_id: (await supabase.auth.getUser()).data.user?.id,
          type: 'medical',
          severity: triageResult?.severity || 'STANDARD',
          latitude: userLocation[0],
          longitude: userLocation[1],
          status: 'active' as EmergencyStatus,
        })
        .select()
        .single()

      if (emergencyError) throw emergencyError

      setEmergencyId(emergencyData.id)

      const availableAmbulances = await supabase
        .from('ambulances')
        .select('*')
        .eq('status', 'available')

      if (availableAmbulances.data && availableAmbulances.data.length > 0) {
        const nearestAmbulance = findNearest(
          userLocation[0],
          userLocation[1],
          availableAmbulances.data
        )

        if (nearestAmbulance) {
          await supabase
            .from('ambulances')
            .update({ status: 'busy', current_emergency_id: emergencyData.id })
            .eq('id', nearestAmbulance.id)

          await supabase
            .from('emergencies')
            .update({ assigned_ambulance_id: nearestAmbulance.id, status: 'assigned' as EmergencyStatus })
            .eq('id', emergencyData.id)

          setAmbulance(nearestAmbulance)
          setAmbulancePosition([nearestAmbulance.latitude, nearestAmbulance.longitude])
        }
      }

      if (!selectedHospitalId && hospitals.length > 0) {
        const nearestHospital = findNearest(userLocation[0], userLocation[1], hospitals)
        if (nearestHospital) {
          setSelectedHospitalId(nearestHospital.id)
          await supabase
            .from('emergencies')
            .update({ assigned_hospital_id: nearestHospital.id })
            .eq('id', emergencyData.id)
        }
      }

      const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId)
      if (selectedHospital && ambulance) {
        const route = generateRoutePoints(
          [ambulance.latitude, ambulance.longitude],
          [selectedHospital.latitude, selectedHospital.longitude]
        )
        setRoutePoints(route)

        const routeDistance = haversineDistance(
          ambulance.latitude,
          ambulance.longitude,
          selectedHospital.latitude,
          selectedHospital.longitude
        )
        const dist = calculateETA(routeDistance)
        setEta(dist)
        setDistance(formatDistance(routeDistance))
      }

      const resetSignals = signals.map((s) => ({ ...s, is_crossed: false, state: 'red' as const }))
      setSignals(resetSignals)

      setEmergencyActive(true)
      showToast('🚨 Emergency activated! Help is on the way.', 'success')

      startSimulation()
    } catch (error) {
      console.error('Error activating emergency:', error)
      showToast('Failed to activate emergency. Please try again.', 'error')
    }
  }

  const startSimulation = () => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current)
    }

    simulationIntervalRef.current = setInterval(async () => {
      if (!ambulancePosition || !selectedHospitalId) return

      const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId)
      if (!selectedHospital) return

      const newPosition = simulateAmbulanceMovement(
        ambulancePosition,
        [selectedHospital.latitude, selectedHospital.longitude],
        AMBULANCE_STEP_SIZE
      )

      setAmbulancePosition(newPosition)

      const updatedSignals = updateSignalStates(
        newPosition[0],
        newPosition[1],
        signals
      )
      setSignals(updatedSignals)

      for (const signal of updatedSignals) {
        await supabase
          .from('traffic_signals')
          .update({ state: signal.state, is_crossed: signal.is_crossed })
          .eq('id', signal.id)
      }

      const remainingDistance = haversineDistance(
        newPosition[0],
        newPosition[1],
        selectedHospital.latitude,
        selectedHospital.longitude
      )
      const newEta = calculateETA(remainingDistance)
      setEta(newEta)
      setDistance(formatDistance(remainingDistance))

      if (hasAmbulanceArrived(newPosition, [selectedHospital.latitude, selectedHospital.longitude])) {
        await handleArrival()
      }
    }, AMBULANCE_MOVE_INTERVAL)
  }

  const handleArrival = async () => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current)
      simulationIntervalRef.current = null
    }

    const responseTime = emergencyStartTimeRef.current
      ? Math.floor((Date.now() - emergencyStartTimeRef.current) / 1000)
      : null

    if (emergencyId) {
      await supabase
        .from('emergencies')
        .update({
          status: 'resolved' as EmergencyStatus,
          response_time_seconds: responseTime,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', emergencyId)
    }

    if (ambulance) {
      await supabase
        .from('ambulances')
        .update({ status: 'available', current_emergency_id: null })
        .eq('id', ambulance.id)
    }

    const resetSignals = signals.map((s) => ({ ...s, is_crossed: false, state: 'red' as const }))
    setSignals(resetSignals)

    for (const signal of resetSignals) {
      await supabase
        .from('traffic_signals')
        .update({ state: signal.state, is_crossed: signal.is_crossed })
        .eq('id', signal.id)
    }

    showToast('🚑 Ambulance arrived at hospital!', 'success')
    setEmergencyActive(false)
    setAmbulance(null)
    setAmbulancePosition(null)
    setRoutePoints([])
    setEta(null)
    setDistance(null)
  }

  const handleHospitalSelect = async (hospitalId: string) => {
    setSelectedHospitalId(hospitalId)

    if (emergencyId) {
      await supabase
        .from('emergencies')
        .update({ assigned_hospital_id: hospitalId })
        .eq('id', emergencyId)
    }

    if (ambulance && ambulancePosition) {
      const selectedHospital = hospitals.find((h) => h.id === hospitalId)
      if (selectedHospital) {
        const route = generateRoutePoints(
          ambulancePosition,
          [selectedHospital.latitude, selectedHospital.longitude]
        )
        setRoutePoints(route)

        const dist = haversineDistance(
          ambulancePosition[0],
          ambulancePosition[1],
          selectedHospital.latitude,
          selectedHospital.longitude
        )
        setEta(calculateETA(dist))
        setDistance(formatDistance(dist))
      }
    }
  }

  const handleTriageResult = (result: TriageResult) => {
    setTriageResult(result)
  }

  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current)
      }
    }
  }, [])

  const mapHospitals = hospitals.map((h) => ({
    id: h.id,
    name: h.name,
    latitude: h.latitude,
    longitude: h.longitude,
    beds_available: h.beds_available,
    has_icu: h.has_icu,
    has_blood_bank: h.has_blood_bank,
    trauma_level: h.trauma_level,
  }))

  if (isMobile) {
    return (
      <div className="flex flex-col h-screen bg-slate-950">
        <DynamicMap
          center={userLocation || DEFAULT_CENTER}
          zoom={14}
          userLocation={userLocation}
          ambulanceLocation={ambulancePosition}
          hospitals={mapHospitals}
          signals={signals}
          routePoints={routePoints}
          onHospitalSelect={handleHospitalSelect}
          selectedHospitalId={selectedHospitalId}
          className="h-[40vh]"
        />

        <div className="flex-1 overflow-y-auto">
          <LeftPanel
            userLocation={userLocation}
            ambulance={ambulance}
            signals={signals}
            triageResult={triageResult}
            emergencyActive={emergencyActive}
            eta={eta}
            distance={distance}
            ambulancePosition={ambulancePosition}
            onActivate={handleSOSActivate}
            onTriageResult={handleTriageResult}
          />

          <RightPanel
            hospitals={hospitals}
            selectedHospitalId={selectedHospitalId}
            userLocation={userLocation}
            onSelectHospital={handleHospitalSelect}
          />
        </div>

        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-950">
      <LeftPanel
        userLocation={userLocation}
        ambulance={ambulance}
        signals={signals}
        triageResult={triageResult}
        emergencyActive={emergencyActive}
        eta={eta}
        distance={distance}
        ambulancePosition={ambulancePosition}
        onActivate={handleSOSActivate}
        onTriageResult={handleTriageResult}
      />

      <div className="flex-1">
        <DynamicMap
          center={userLocation || DEFAULT_CENTER}
          zoom={14}
          userLocation={userLocation}
          ambulanceLocation={ambulancePosition}
          hospitals={mapHospitals}
          signals={signals}
          routePoints={routePoints}
          onHospitalSelect={handleHospitalSelect}
          selectedHospitalId={selectedHospitalId}
          className="h-full"
        />
      </div>

      <RightPanel
        hospitals={hospitals}
        selectedHospitalId={selectedHospitalId}
        userLocation={userLocation}
        onSelectHospital={handleHospitalSelect}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
