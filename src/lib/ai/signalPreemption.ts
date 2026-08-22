import { TrafficSignal } from '@/types'
import { haversineDistance } from '@/lib/utils'

export function updateSignalStates(
  ambulanceLat: number,
  ambulanceLng: number,
  signals: TrafficSignal[],
  crossingThreshold: number = 200
): TrafficSignal[] {
  const updatedSignals = signals.map((signal): TrafficSignal => {
    const distance = haversineDistance(ambulanceLat, ambulanceLng, signal.latitude, signal.longitude)

    if (distance < crossingThreshold) {
      return {
        ...signal,
        is_crossed: true,
        state: 'red',
      }
    }

    return {
      ...signal,
      is_crossed: false,
      state: 'red',
    }
  })

  const nonCrossedSignals = updatedSignals.filter((s) => !s.is_crossed)

  if (nonCrossedSignals.length > 0) {
    let nearestSignal = nonCrossedSignals[0]
    let minDistance = haversineDistance(
      ambulanceLat,
      ambulanceLng,
      nearestSignal.latitude,
      nearestSignal.longitude
    )

    for (let i = 1; i < nonCrossedSignals.length; i++) {
      const distance = haversineDistance(
        ambulanceLat,
        ambulanceLng,
        nonCrossedSignals[i].latitude,
        nonCrossedSignals[i].longitude
      )
      if (distance < minDistance) {
        minDistance = distance
        nearestSignal = nonCrossedSignals[i]
      }
    }

    const nearestIndex = updatedSignals.findIndex((s) => s.id === nearestSignal.id)
    if (nearestIndex !== -1) {
      updatedSignals[nearestIndex] = {
        ...updatedSignals[nearestIndex],
        state: 'green',
      }
    }
  }

  return updatedSignals
}

export function simulateAmbulanceMovement(
  currentPos: [number, number],
  targetPos: [number, number],
  stepSize: number = 0.001
): [number, number] {
  const [currentLat, currentLng] = currentPos
  const [targetLat, targetLng] = targetPos

  const distance = haversineDistance(currentLat, currentLng, targetLat, targetLng)

  if (distance < stepSize * 111000) {
    return targetPos
  }

  const latDiff = targetLat - currentLat
  const lngDiff = targetLng - currentLng

  const magnitude = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff)

  const normalizedLat = latDiff / magnitude
  const normalizedLng = lngDiff / magnitude

  const newLat = currentLat + normalizedLat * stepSize
  const newLng = currentLng + normalizedLng * stepSize

  return [newLat, newLng]
}

export function hasAmbulanceArrived(
  ambulancePos: [number, number],
  hospitalPos: [number, number],
  threshold: number = 100
): boolean {
  const [ambulanceLat, ambulanceLng] = ambulancePos
  const [hospitalLat, hospitalLng] = hospitalPos

  const distance = haversineDistance(ambulanceLat, ambulanceLng, hospitalLat, hospitalLng)

  return distance < threshold
}
