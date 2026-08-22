export interface RoutePoint {
  lat: number
  lng: number
  timestamp: number
}

export interface DeviationResult {
  isDeviation: boolean
  angle: number
  confidence: number
}

/**
 * Detect route deviation anomaly using angle comparison
 * Compares current movement direction with historical route patterns
 */
export function detectRouteDeviation(
  currentPoints: RoutePoint[],
  historicalRoute: RoutePoint[]
): DeviationResult {
  // Need at least 3 points to calculate direction
  if (currentPoints.length < 3) {
    return { isDeviation: false, angle: 0, confidence: 0 }
  }

  // Calculate current direction vector
  const firstPoint = currentPoints[0]
  const lastPoint = currentPoints[currentPoints.length - 1]
  
  const deltaLat = lastPoint.lat - firstPoint.lat
  const deltaLng = lastPoint.lng - firstPoint.lng
  
  // Current angle in degrees (0-360)
  const currentAngle = Math.atan2(deltaLat, deltaLng) * (180 / Math.PI)
  const normalizedCurrentAngle = currentAngle < 0 ? currentAngle + 360 : currentAngle

  // Find nearest segment on historical route
  let minDistance = Infinity
  let nearestSegmentAngle = 0
  
  for (let i = 0; i < historicalRoute.length - 1; i++) {
    const segmentStart = historicalRoute[i]
    const segmentEnd = historicalRoute[i + 1]
    
    // Calculate segment direction
    const segDeltaLat = segmentEnd.lat - segmentStart.lat
    const segDeltaLng = segmentEnd.lng - segmentStart.lng
    const segmentAngle = Math.atan2(segDeltaLat, segDeltaLng) * (180 / Math.PI)
    const normalizedSegmentAngle = segmentAngle < 0 ? segmentAngle + 360 : segmentAngle
    
    // Calculate distance from current position to this segment
    const distance = pointToSegmentDistance(
      lastPoint.lat,
      lastPoint.lng,
      segmentStart.lat,
      segmentStart.lng,
      segmentEnd.lat,
      segmentEnd.lng
    )
    
    if (distance < minDistance) {
      minDistance = distance
      nearestSegmentAngle = normalizedSegmentAngle
    }
  }

  // Calculate deviation angle
  let angleDiff = Math.abs(normalizedCurrentAngle - nearestSegmentAngle)
  if (angleDiff > 180) {
    angleDiff = 360 - angleDiff
  }

  // Threshold for deviation (45 degrees)
  const isDeviation = angleDiff > 45
  
  // Confidence based on how far over the threshold
  const confidence = Math.min(1.0, angleDiff / 90)

  return {
    isDeviation,
    angle: angleDiff,
    confidence,
  }
}

/**
 * Calculate distance from point to line segment
 */
function pointToSegmentDistance(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const A = px - x1
  const B = py - y1
  const C = x2 - x1
  const D = y2 - y1

  const dot = A * C + B * D
  const lenSq = C * C + D * D
  let param = -1

  if (lenSq !== 0) {
    param = dot / lenSq
  }

  let xx, yy

  if (param < 0) {
    xx = x1
    yy = y1
  } else if (param > 1) {
    xx = x2
    yy = y2
  } else {
    xx = x1 + param * C
    yy = y1 + param * D
  }

  const dx = px - xx
  const dy = py - yy
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Generate a mock historical route for demonstration
 * Home to school route in Vijayawada
 */
export function generateMockHistoricalRoute(): RoutePoint[] {
  const route: RoutePoint[] = []
  const startTime = Date.now() - 24 * 60 * 60 * 1000 // 24 hours ago
  
  // Route points from home to school
  const waypoints = [
    { lat: 16.5100, lng: 80.6400 }, // Home
    { lat: 16.5110, lng: 80.6410 },
    { lat: 16.5120, lng: 80.6420 },
    { lat: 16.5130, lng: 80.6430 },
    { lat: 16.5140, lng: 80.6440 },
    { lat: 16.5150, lng: 80.6450 },
    { lat: 16.5160, lng: 80.6460 },
    { lat: 16.5170, lng: 80.6470 },
    { lat: 16.5180, lng: 80.6480 },
    { lat: 16.5190, lng: 80.6490 },
    { lat: 16.5200, lng: 80.6500 }, // School
  ]

  const timeInterval = 30 * 60 * 1000 // 30 minutes between points

  waypoints.forEach((point, index) => {
    route.push({
      ...point,
      timestamp: startTime + (index * timeInterval),
    })
  })

  return route
}

/**
 * Calculate angle between two points
 */
export function calculateAngle(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const deltaLat = lat2 - lat1
  const deltaLng = lng2 - lng1
  const angle = Math.atan2(deltaLat, deltaLng) * (180 / Math.PI)
  return angle < 0 ? angle + 360 : angle
}

/**
 * Normalize angle to 0-360 range
 */
export function normalizeAngle(angle: number): number {
  while (angle < 0) angle += 360
  while (angle >= 360) angle -= 360
  return angle
}
