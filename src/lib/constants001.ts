import { UserRole, BloodGroup } from '@/types'

export const DEFAULT_CENTER: [number, number] = [16.5062, 80.6480]
export const DEFAULT_ZOOM = 14
export const SIGNAL_CROSSING_THRESHOLD = 200
export const SIGNAL_PREEMPTION_RADIUS = 800
export const AMBULANCE_ARRIVAL_THRESHOLD = 100
export const SAFE_ZONE_DEFAULT_RADIUS = 500
export const AMBULANCE_MOVE_INTERVAL = 2000
export const AMBULANCE_STEP_SIZE = 0.001
export const CHILD_LOCATION_POLL_INTERVAL = 3000
export const CHILD_GPS_UPDATE_INTERVAL = 10000
export const SOS_HOLD_DURATION = 3000
export const MIN_DONATION_GAP_DAYS = 90
export const MAX_DONOR_SEARCH_RADIUS_KM = 20

export const BLOOD_MATCH_WEIGHTS = {
  blood: 0.5,
  proximity: 0.3,
  availability: 0.2,
}

export const BLOOD_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'O-': ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
  'A+': ['A+', 'AB+'],
  'A-': ['A+', 'A-', 'AB+', 'AB-'],
  'B+': ['B+', 'AB+'],
  'B-': ['B+', 'B-', 'AB+', 'AB-'],
  'AB+': ['AB+'],
  'AB-': ['AB+', 'AB-'],
}

export const USER_ROLES = [
  { value: 'citizen' as UserRole, label: 'Citizen', emoji: '👤' },
  { value: 'parent' as UserRole, label: 'Parent', emoji: '👨‍👩‍👧‍👦' },
  { value: 'child' as UserRole, label: 'Child', emoji: '👶' },
  { value: 'elderly' as UserRole, label: 'Elderly', emoji: '👴' },
  { value: 'woman' as UserRole, label: 'Woman', emoji: '👩' },
  { value: 'admin' as UserRole, label: 'Admin', emoji: '🛡️' },
]

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export const EMERGENCY_NUMBERS = {
  ambulance: '108',
  police: '100',
  fire: '101',
  women: '181',
  childline: '1098',
}

export const SEVERITY_COLORS = {
  CRITICAL: {
    bg: 'bg-red-500',
    text: 'text-red-500',
    border: 'border-red-500',
    bgLight: 'bg-red-500/10',
  },
  URGENT: {
    bg: 'bg-amber-500',
    text: 'text-amber-500',
    border: 'border-amber-500',
    bgLight: 'bg-amber-500/10',
  },
  STANDARD: {
    bg: 'bg-green-500',
    text: 'text-green-500',
    border: 'border-green-500',
    bgLight: 'bg-green-500/10',
  },
}
