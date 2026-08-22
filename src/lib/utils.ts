export function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lng2 - lng1) * Math.PI) / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

export function manhattanDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const latDiff = Math.abs(lat2 - lat1) * 111000
  const lngDiff = Math.abs(lng2 - lng1) * 111000 * Math.cos((lat1 + lat2) / 2 * Math.PI / 180)
  return latDiff + lngDiff
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`
  }
  return `${(meters / 1000).toFixed(1)}km`
}

export function timeAgo(date: string | Date): string {
  const now = new Date()
  const past = new Date(date)
  const seconds = Math.floor((now.getTime() - past.getTime()) / 1000)

  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function generateRoutePoints(start: [number, number], end: [number, number], steps: number = 20): [number, number][] {
  const points: [number, number][] = []
  const [startLat, startLng] = start
  const [endLat, endLng] = end

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const lat = startLat + (endLat - startLat) * t
    const lng = startLng + (endLng - startLng) * t
    points.push([lat, lng])
  }

  return points
}

export function findNearest<T extends { latitude: number; longitude: number }>(
  lat: number,
  lng: number,
  items: T[]
): T | null {
  if (items.length === 0) return null

  let nearest = items[0]
  let minDistance = haversineDistance(lat, lng, items[0].latitude, items[0].longitude)

  for (let i = 1; i < items.length; i++) {
    const distance = haversineDistance(lat, lng, items[i].latitude, items[i].longitude)
    if (distance < minDistance) {
      minDistance = distance
      nearest = items[i]
    }
  }

  return nearest
}

export function calculateETA(distanceMeters: number, speedKmh: number = 40): number {
  const speedMs = speedKmh * 1000 / 3600
  const timeSeconds = distanceMeters / speedMs
  return Math.ceil(timeSeconds / 60)
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
