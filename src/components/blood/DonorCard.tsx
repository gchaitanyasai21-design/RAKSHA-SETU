'use client'

import { Phone, MessageCircle, Droplets } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { BloodDonor, DonorScore } from '@/types'
import { haversineDistance, timeAgo } from '@/lib/utils'
import { formatMatchScore } from '@/lib/ai/bloodMatch'

interface DonorCardProps {
  donor: BloodDonor
  score?: DonorScore
  userLocation?: [number, number]
}

export const DonorCard: React.FC<DonorCardProps> = ({ donor, score, userLocation }) => {
  const distance = userLocation
    ? haversineDistance(userLocation[0], userLocation[1], donor.latitude, donor.longitude) / 1000
    : null

  const lastDonationDays = donor.last_donation_date
    ? Math.floor((new Date().getTime() - new Date(donor.last_donation_date).getTime()) / (1000 * 60 * 60 * 24))
    : null

  const matchInfo = score ? formatMatchScore(score.score) : null

  return (
    <GlassCard hover>
      <div className="flex items-start gap-4">
        {/* Blood Group Badge */}
        <div className="flex-shrink-0">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg">
            <span className="text-2xl font-bold text-white">{donor.blood_group}</span>
          </div>
        </div>

        {/* Donor Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-slate-200">Anonymous Donor</h4>
            <Badge variant={donor.is_available ? 'success' : 'danger'} size="sm" className={donor.is_available ? '' : 'bg-red-600/20 text-red-400 border-red-500/30'}>
              {donor.is_available ? 'Available' : 'Unavailable'}
            </Badge>
          </div>

          {/* Match Score */}
          {score && (
            <div className="mb-2">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-medium ${matchInfo.color}`}>
                  {matchInfo.text}
                </span>
                <span className="text-xs text-slate-400">
                  ({Math.round(score.score * 100)}%)
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    matchInfo.color === 'text-emerald-400' ? 'bg-emerald-500' :
                    matchInfo.color === 'text-blue-400' ? 'bg-blue-500' :
                    matchInfo.color === 'text-yellow-400' ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${score.score * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Details */}
          <div className="flex flex-wrap gap-2 text-sm text-slate-400 mb-2">
            {distance !== null && (
              <span className="flex items-center gap-1">
                📍 {distance.toFixed(1)} km away
              </span>
            )}
            <span className="flex items-center gap-1">
              🩸 {donor.blood_group}
            </span>
            {lastDonationDays !== null && (
              <span className="flex items-center gap-1">
                Last donation: {lastDonationDays} days ago
              </span>
            )}
            {donor.total_donations > 0 && (
              <Badge variant="info" size="sm">
                {donor.total_donations} donation{donor.total_donations > 1 ? 's' : ''}
              </Badge>
            )}
          </div>

          {/* Health Conditions */}
          {donor.health_conditions && donor.health_conditions.length > 0 && (
            <div className="text-xs text-slate-500 mb-2">
              <span className="text-slate-400">Health conditions: </span>
              {donor.health_conditions.join(', ')}
            </div>
          )}
        </div>

        {/* Contact Buttons */}
        <div className="flex flex-col gap-2">
          {donor.phone && (
            <Button
              variant="success"
              size="sm"
              icon={Phone}
              onClick={() => window.open(`tel:${donor.phone}`, '_blank')}
            >
              Call
            </Button>
          )}
          {donor.whatsapp && (
            <Button
              variant="success"
              size="sm"
              icon={MessageCircle}
              onClick={() => window.open(`https://wa.me/${donor.whatsapp}`, '_blank')}
            >
              WhatsApp
            </Button>
          )}
        </div>
      </div>
    </GlassCard>
  )
}
