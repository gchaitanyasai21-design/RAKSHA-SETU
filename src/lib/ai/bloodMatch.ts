import { BLOOD_COMPATIBILITY, BLOOD_MATCH_WEIGHTS, MAX_DONOR_SEARCH_RADIUS_KM, MIN_DONATION_GAP_DAYS } from '@/lib/constants'
import { haversineDistance } from '@/lib/utils'
import { BloodGroup, BloodDonor, DonorScore } from '@/types'

/**
 * Score blood donors based on compatibility, proximity, and availability
 * Returns sorted array of donors with scores, filtered to score > 0
 */
export function scoreDonors(
  requestedGroup: BloodGroup,
  requestLat: number,
  requestLng: number,
  donors: BloodDonor[],
  maxRadiusKm: number = MAX_DONOR_SEARCH_RADIUS_KM
): DonorScore[] {
  const scoredDonors: DonorScore[] = []

  for (const donor of donors) {
    // 1. Blood Compatibility Score (0-1)
    let bloodScore = 0
    const compatibleGroups = BLOOD_COMPATIBILITY[donor.blood_group] || []
    
    if (compatibleGroups.includes(requestedGroup)) {
      // Exact match gets higher score
      bloodScore = donor.blood_group === requestedGroup ? 1.0 : 0.7
    } else {
      // Incompatible - skip this donor
      continue
    }

    // 2. Proximity Score (0-1)
    const distanceMeters = haversineDistance(requestLat, requestLng, donor.latitude, donor.longitude)
    const distanceKm = distanceMeters / 1000
    
    let proximityScore = 0
    if (distanceKm <= maxRadiusKm) {
      proximityScore = Math.max(0, 1.0 - (distanceKm / maxRadiusKm))
    } else {
      // Beyond max radius - skip this donor
      continue
    }

    // 3. Availability Score (0-1)
    let availabilityScore = 0
    
    if (donor.is_available) {
      availabilityScore = 1.0
      
      // Check last donation date
      if (donor.last_donation_date) {
        const lastDonation = new Date(donor.last_donation_date)
        const now = new Date()
        const daysSince = (now.getTime() - lastDonation.getTime()) / (1000 * 60 * 60 * 24)
        
        if (daysSince < MIN_DONATION_GAP_DAYS) {
          // Too recent - reduce availability score
          availabilityScore = 0.3
        }
      }
    } else {
      // Not available - skip this donor
      continue
    }

    // 4. Final Score (weighted)
    const finalScore = 
      (bloodScore * BLOOD_MATCH_WEIGHTS.blood) +
      (proximityScore * BLOOD_MATCH_WEIGHTS.proximity) +
      (availabilityScore * BLOOD_MATCH_WEIGHTS.availability)

    scoredDonors.push({
      donor_id: donor.id,
      score: finalScore,
      blood_score: bloodScore,
      proximity_score: proximityScore,
      availability_score: availabilityScore,
      distance_km: distanceKm,
    })
  }

  // Sort by score descending
  scoredDonors.sort((a, b) => b.score - a.score)

  return scoredDonors
}

/**
 * Get all blood groups that can donate to the requested group
 * (Inverse of BLOOD_COMPATIBILITY)
 */
export function getCompatibleGroups(requestedGroup: BloodGroup): BloodGroup[] {
  const compatibleGroups: BloodGroup[] = []

  for (const [donorGroup, canDonateTo] of Object.entries(BLOOD_COMPATIBILITY)) {
    if (canDonateTo.includes(requestedGroup)) {
      compatibleGroups.push(donorGroup as BloodGroup)
    }
  }

  return compatibleGroups
}

/**
 * Format match score into human-readable text and color
 */
export function formatMatchScore(score: number): { text: string; color: string } {
  if (score > 0.8) {
    return { text: 'Excellent Match', color: 'text-emerald-400' }
  } else if (score > 0.6) {
    return { text: 'Good Match', color: 'text-blue-400' }
  } else if (score > 0.4) {
    return { text: 'Fair Match', color: 'text-yellow-400' }
  } else {
    return { text: 'Low Match', color: 'text-red-400' }
  }
}

/**
 * Check if a donor can donate to a specific blood group
 */
export function canDonateTo(donorGroup: BloodGroup, recipientGroup: BloodGroup): boolean {
  const compatibleGroups = BLOOD_COMPATIBILITY[donorGroup] || []
  return compatibleGroups.includes(recipientGroup)
}

/**
 * Get recipient groups that a donor can donate to
 */
export function getRecipientGroups(donorGroup: BloodGroup): BloodGroup[] {
  return BLOOD_COMPATIBILITY[donorGroup] || []
}
