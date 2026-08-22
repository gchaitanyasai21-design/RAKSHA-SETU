export type UserRole = 'citizen' | 'parent' | 'child' | 'elderly' | 'woman' | 'admin'
export type Severity = 'CRITICAL' | 'URGENT' | 'STANDARD'
export type EmergencyStatus = 'active' | 'assigned' | 'en_route' | 'resolved' | 'cancelled'
export type AmbulanceStatus = 'available' | 'busy' | 'offline' | 'maintenance'
export type SignalState = 'red' | 'yellow' | 'green'
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'

export interface User {
  id: string
  auth_id: string
  name: string
  email: string
  phone: string
  role: UserRole
  blood_group: BloodGroup | null
  emergency_contact: string | null
  emergency_contact_phone: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserLocation {
  id: string
  user_id: string
  latitude: number
  longitude: number
  accuracy: number | null
  altitude: number | null
  speed: number | null
  heading: number | null
  timestamp: string
}

export interface Emergency {
  id: string
  user_id: string
  type: string
  severity: Severity
  status: EmergencyStatus
  latitude: number
  longitude: number
  description: string | null
  symptoms: string[] | null
  assigned_ambulance_id: string | null
  assigned_hospital_id: string | null
  response_time_seconds: number | null
  resolved_at: string | null
  created_at: string
  updated_at: string
}

export interface Ambulance {
  id: string
  vehicle_number: string
  driver_name: string
  driver_phone: string
  vehicle_type: string
  latitude: number
  longitude: number
  status: AmbulanceStatus
  current_emergency_id: string | null
  created_at: string
  updated_at: string
}

export interface Hospital {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone: string
  email: string | null
  beds_total: number
  beds_available: number
  has_trauma_center: boolean
  has_icu: boolean
  has_blood_bank: boolean
  trauma_level: number | null
  specialties: string[] | null
  is_active: boolean
}

export interface TrafficSignal {
  id: string
  name: string
  intersection: string
  latitude: number
  longitude: number
  state: SignalState
  is_crossed: boolean
  is_active: boolean
}

export interface FamilyGroup {
  id: string
  name: string
  created_by: string
  invite_code: string
  created_at: string
}

export interface FamilyMember {
  id: string
  group_id: string
  user_id: string
  role_in_family: string
  nickname: string | null
  joined_at: string
}

export interface SafeZone {
  id: string
  group_id: string
  name: string
  latitude: number
  longitude: number
  radius_meters: number
  zone_type: string
  is_active: boolean
}

export interface BloodRequest {
  id: string
  requester_id: string
  patient_name: string
  blood_group: BloodGroup
  units_needed: number
  urgency: string
  hospital_name: string
  hospital_address: string
  latitude: number
  longitude: number
  contact_phone: string
  contact_name: string
  notes: string | null
  status: string
  fulfilled_at: string | null
  created_at: string
}

export interface BloodDonor {
  id: string
  user_id: string
  blood_group: BloodGroup
  latitude: number
  longitude: number
  phone: string
  whatsapp: string | null
  is_available: boolean
  last_donation_date: string | null
  total_donations: number
  health_conditions: string[] | null
}

export interface BloodBank {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone: string
  available_groups: BloodGroup[]
  is_active: boolean
}

export interface SafetyAlert {
  id: string
  user_id: string
  alert_type: string
  latitude: number
  longitude: number
  status: string
  contacts_notified: string[] | null
  description: string | null
  created_at: string
}

export interface TrustedContact {
  id: string
  user_id: string
  name: string
  phone: string
  email: string | null
  relationship: string
  priority: number
}

export interface PoliceStation {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone: string
  station_type: string
  is_active: boolean
}

export interface FireAlert {
  id: string
  reporter_id: string
  building_type: string
  floor_count: number
  estimated_people: number
  latitude: number
  longitude: number
  description: string | null
  assigned_station_id: string | null
  status: string
  resolved_at: string | null
  created_at: string
}

export interface FireStation {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone: string
  units_total: number
  units_available: number
  is_active: boolean
}

export interface MedicineReminder {
  id: string
  user_id: string
  medicine_name: string
  dosage: string
  scheduled_time: string
  frequency: string
  is_taken: boolean
  taken_at: string | null
  notes: string | null
  is_active: boolean
}

export interface AdminLog {
  id: string
  admin_id: string
  action: string
  module: string
  target_id: string | null
  target_type: string | null
  details: Record<string, any> | null
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  module: string
  is_read: boolean
  data: Record<string, any> | null
  created_at: string
}

export interface SystemStats {
  total_users: number
  active_emergencies: number
  available_ambulances: number
  total_ambulances: number
  total_hospitals: number
  active_blood_requests: number
  active_fire_alerts: number
  active_safety_alerts: number
  avg_response_time: number
}

export interface MapMarkerData {
  id: string
  lat: number
  lng: number
  type: string
  label: string
  data: Record<string, any>
}

export interface TriageResult {
  severity: Severity
  confidence: number
  reasoning: string
}

export interface DonorScore {
  donor_id: string
  score: number
  blood_score: number
  proximity_score: number
  availability_score: number
  distance_km: number
}

export interface DeviationResult {
  isDeviation: boolean
  angle: number
  confidence: number
}

export interface ClusterResult {
  centroid: [number, number]
  points: [number, number][]
  density: number
}
