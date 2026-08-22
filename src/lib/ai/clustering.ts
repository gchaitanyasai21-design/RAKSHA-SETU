import { ClusterResult } from '@/types'

interface Point {
  lat: number
  lng: number
}

interface ClusterAssignment {
  pointIndex: number
  centroidIndex: number
}

/**
 * K-Means Spatial Clustering Algorithm
 * Groups geographical points into k clusters based on spatial proximity
 */
export function kMeansClustering(
  points: Point[],
  k: number = 5,
  maxIterations: number = 50
): ClusterResult[] {
  // Handle edge case: no points
  if (points.length === 0) {
    return []
  }

  // Handle edge case: k > number of points
  if (k > points.length) {
    k = points.length
  }

  // Initialize centroids randomly from existing points
  const centroidIndices = new Set<number>()
  while (centroidIndices.size < k) {
    const randomIndex = Math.floor(Math.random() * points.length)
    centroidIndices.add(randomIndex)
  }

  let centroids = Array.from(centroidIndices).map(index => ({
    lat: points[index].lat,
    lng: points[index].lng,
  }))

  let assignments: ClusterAssignment[] = []
  let converged = false
  let iteration = 0

  while (!converged && iteration < maxIterations) {
    // Assign each point to nearest centroid
    const newAssignments: ClusterAssignment[] = points.map((point, pointIndex) => {
      let minDistance = Infinity
      let nearestCentroidIndex = 0

      centroids.forEach((centroid, centroidIndex) => {
        const distance = euclideanDistance(point, centroid)
        if (distance < minDistance) {
          minDistance = distance
          nearestCentroidIndex = centroidIndex
        }
      })

      return { pointIndex, centroidIndex: nearestCentroidIndex }
    })

    // Check for convergence
    if (assignments.length > 0) {
      const assignmentsChanged = newAssignments.some(
        (newAssignment, index) =>
          newAssignment.centroidIndex !== assignments[index].centroidIndex
      )
      if (!assignmentsChanged) {
        converged = true
      }
    }

    assignments = newAssignments

    // Update centroids to mean of assigned points
    const newCentroids = centroids.map((_, centroidIndex) => {
      const assignedPoints = assignments
        .filter(a => a.centroidIndex === centroidIndex)
        .map(a => points[a.pointIndex])

      if (assignedPoints.length === 0) {
        return centroids[centroidIndex] // Keep old centroid if no points assigned
      }

      const meanLat = assignedPoints.reduce((sum, p) => sum + p.lat, 0) / assignedPoints.length
      const meanLng = assignedPoints.reduce((sum, p) => sum + p.lng, 0) / assignedPoints.length

      return { lat: meanLat, lng: meanLng }
    })

    centroids = newCentroids
    iteration++
  }

  // Build cluster results
  const clusters: ClusterResult[] = centroids.map((centroid, centroidIndex) => {
    const clusterPoints = assignments
      .filter(a => a.centroidIndex === centroidIndex)
      .map(a => [points[a.pointIndex].lat, points[a.pointIndex].lng] as [number, number])

    // Calculate density (points per unit area approximation)
    const density = clusterPoints.length > 0 ? clusterPoints.length : 0

    return {
      centroid: [centroid.lat, centroid.lng],
      points: clusterPoints,
      density,
    }
  })

  // Sort by density descending
  clusters.sort((a, b) => b.density - a.density)

  return clusters
}

/**
 * Convert cluster results to heatmap data format
 * Returns array of [lat, lng, intensity] tuples
 */
export function clustersToHeatmapData(clusters: ClusterResult[]): [number, number, number][] {
  const heatmapData: [number, number, number][] = []

  clusters.forEach(cluster => {
    // Base intensity on cluster density
    const baseIntensity = Math.min(cluster.density / 10, 1) // Normalize to 0-1

    cluster.points.forEach(([lat, lng]) => {
      // Add some variation in intensity within cluster
      const variation = Math.random() * 0.2
      const intensity = Math.min(baseIntensity + variation, 1)
      heatmapData.push([lat, lng, intensity])
    })
  })

  return heatmapData
}

/**
 * Calculate Euclidean distance between two points
 */
function euclideanDistance(point1: Point, point2: Point): number {
  const latDiff = point1.lat - point2.lat
  const lngDiff = point1.lng - point2.lng
  return Math.sqrt(latDiff * latDiff + lngDiff * lngDiff)
}

/**
 * Calculate cluster density (points per square degree approximation)
 */
export function calculateClusterDensity(
  points: [number, number][],
  centroid: [number, number]
): number {
  if (points.length === 0) return 0

  // Calculate bounding box of cluster
  const lats = points.map(p => p[0])
  const lngs = points.map(p => p[1])

  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)

  const area = (maxLat - minLat) * (maxLng - minLng)

  if (area === 0) return points.length

  return points.length / area
}
