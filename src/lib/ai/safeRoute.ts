import { PoliceStation, Hospital } from '@/types'

/**
 * Calculate the distance between two coordinates in kilometers using Haversine formula
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  
  return distance
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Calculate safety score for a location based on proximity to police stations and hospitals
 * @param routeLat - Latitude of the location
 * @param routeLng - Longitude of the location
 * @param policeStations - Array of police stations
 * @param hospitals - Array of hospitals
 * @returns Safety score between 0 and 1
 */
export function calculateSafetyScore(
  routeLat: number,
  routeLng: number,
  policeStations: PoliceStation[],
  hospitals: Hospital[]
): number {
  // Find nearest police station
  let nearestPoliceDistance = Infinity
  for (const station of policeStations) {
    if (station.is_active) {
      const distance = calculateDistance(
        routeLat,
        routeLng,
        station.latitude,
        station.longitude
      )
      if (distance < nearestPoliceDistance) {
        nearestPoliceDistance = distance
      }
    }
  }

  // Find nearest hospital
  let nearestHospitalDistance = Infinity
  for (const hospital of hospitals) {
    if (hospital.is_active) {
      const distance = calculateDistance(
        routeLat,
        routeLng,
        hospital.latitude,
        hospital.longitude
      )
      if (distance < nearestHospitalDistance) {
        nearestHospitalDistance = distance
      }
    }
  }

  // Calculate proximity scores (0 to 1, where 1 is very close)
  const proximityToPolice =
    nearestPoliceDistance !== Infinity
      ? Math.max(0, 1 - nearestPoliceDistance / 5)
      : 0
  
  const proximityToHospital =
    nearestHospitalDistance !== Infinity
      ? Math.max(0, 1 - nearestHospitalDistance / 5)
      : 0

  // Weighted safety score (police proximity is more important)
  const safetyScore = 0.6 * proximityToPolice + 0.4 * proximityToHospital

  return Math.max(0, Math.min(1, safetyScore))
}

/**
 * Find the safest route between two points by evaluating safety scores along the path
 * @param start - Starting coordinates [latitude, longitude]
 * @param end - Ending coordinates [latitude, longitude]
 * @param policeStations - Array of police stations
 * @param hospitals - Array of hospitals
 * @param steps - Number of points to evaluate along the route
 * @returns Route points and average safety score
 */
export function findSafestRoute(
  start: [number, number],
  end: [number, number],
  policeStations: PoliceStation[],
  hospitals: Hospital[],
  steps: number = 10
): { points: [number, number][]; avgSafety: number } {
  const points: [number, number][] = []
  const [startLat, startLng] = start
  const [endLat, endLng] = end
  
  let totalSafetyScore = 0

  // Generate points along the direct route
  for (let i = 0; i <= steps; i++) {
    const fraction = i / steps
    const lat = startLat + (endLat - startLat) * fraction
    const lng = startLng + (endLng - startLng) * fraction
    
    points.push([lat, lng])
    
    // Calculate safety score for this point
    const safetyScore = calculateSafetyScore(lat, lng, policeStations, hospitals)
    totalSafetyScore += safetyScore
  }

  const avgSafety = totalSafetyScore / (steps + 1)

  return {
    points,
    avgSafety,
  }
}
