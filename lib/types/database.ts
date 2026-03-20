// Database Types for HotelOps

export type HotelPlan = 'basic' | 'pro' | 'enterprise'
export type UserRole = 'admin' | 'reception' | 'cleaning'
export type RoomStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance'
export type ReservationStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
export type PaymentMethod = 'nequi' | 'card' | 'cash' | 'transfer'
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded'
export type CleaningTaskStatus = 'pending' | 'in_progress' | 'completed'
export type CleaningTaskType = 'checkout' | 'daily' | 'deep' | 'turndown'

export interface Hotel {
  id: string
  name: string
  city: string
  address: string | null
  phone: string | null
  email: string | null
  plan: HotelPlan
  is_active: boolean
  settings: HotelSettings | null
  created_at: string
  updated_at: string
}

export interface HotelSettings {
  check_in_time?: string
  check_out_time?: string
  currency?: string
  timezone?: string
  nequi_number?: string
}

export interface HotelUser {
  id: string
  hotel_id: string
  user_id: string
  role: UserRole
  full_name: string
  phone: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface RoomType {
  id: string
  hotel_id: string
  name: string
  description: string | null
  base_price: number
  max_guests: number
  amenities: string[] | null
  created_at: string
}

export interface Room {
  id: string
  hotel_id: string
  room_type_id: string
  room_number: string
  floor: number | null
  status: RoomStatus
  notes: string | null
  created_at: string
  updated_at: string
  // Relations
  room_type?: RoomType
}

export interface Guest {
  id: string
  hotel_id: string
  full_name: string
  document_type: string | null
  document_number: string | null
  email: string | null
  phone: string | null
  country: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Reservation {
  id: string
  hotel_id: string
  room_id: string
  guest_id: string
  check_in_date: string
  check_out_date: string
  status: ReservationStatus
  adults: number
  children: number
  total_amount: number
  notes: string | null
  created_by: string
  created_at: string
  updated_at: string
  // Relations
  room?: Room
  guest?: Guest
  payments?: Payment[]
}

export interface Payment {
  id: string
  hotel_id: string
  reservation_id: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  reference: string | null
  notes: string | null
  processed_by: string
  created_at: string
  updated_at: string
}

export interface CleaningTask {
  id: string
  hotel_id: string
  room_id: string
  assigned_to: string | null
  task_type: CleaningTaskType
  status: CleaningTaskStatus
  priority: number
  notes: string | null
  scheduled_for: string
  started_at: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
  // Relations
  room?: Room
  assignee?: HotelUser
}

// Dashboard Summary Types
export interface DashboardSummary {
  totalRooms: number
  occupiedRooms: number
  availableRooms: number
  cleaningRooms: number
  todayCheckIns: number
  todayCheckOuts: number
  pendingPayments: number
  pendingTasks: number
}

// Form Types
export interface CreateReservationInput {
  room_id: string
  guest_id?: string
  guest_name: string
  guest_phone?: string
  guest_email?: string
  check_in_date: string
  check_out_date: string
  adults: number
  children?: number
  total_amount: number
  notes?: string
}

export interface CreatePaymentInput {
  reservation_id: string
  amount: number
  method: PaymentMethod
  reference?: string
  notes?: string
}

export interface CreateCleaningTaskInput {
  room_id: string
  assigned_to?: string
  task_type: CleaningTaskType
  priority?: number
  notes?: string
  scheduled_for?: string
}
