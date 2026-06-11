export type Role = 'client' | 'master' | 'admin'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface Profile {
  id: string
  role: Role
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  created_at: string
}

export interface Master {
  id: string
  user_id: string
  bio: string | null
  photo_url: string | null
  is_active: boolean
  created_at: string
  profiles?: Profile
}

export interface Service {
  id: string
  name: string
  description: string | null
  price: number
  duration: number
  category: string | null
  is_active: boolean
  deleted_at: string | null
  created_at: string
  masters?: Master[]
}

export interface AvailableSlot {
  id: string
  master_id: string
  slot_date: string
  start_time: string
  end_time: string
  is_blocked: boolean
}

export interface Booking {
  id: string
  client_id: string
  master_id: string
  service_id: string
  slot_id: string | null
  booking_date: string
  start_time: string
  end_time: string
  status: BookingStatus
  notes: string | null
  created_at: string
  profiles?: Profile
  masters?: Master & { profiles?: Profile }
  services?: Service
}

export interface Payment {
  id: string
  booking_id: string
  amount: number
  status: PaymentStatus
  payment_method: string
  kaspi_phone: string | null
  confirmed_at: string | null
  created_at: string
}

export interface Review {
  id: string
  booking_id: string
  client_id: string
  master_id: string
  rating: number
  comment: string | null
  is_visible: boolean
  created_at: string
  profiles?: Profile
}

export interface Portfolio {
  id: string
  master_id: string
  image_url: string
  description: string | null
  service_id: string | null
  created_at: string
}
