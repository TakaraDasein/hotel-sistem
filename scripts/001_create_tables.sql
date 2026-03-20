-- HotelOps Database Schema
-- Sistema de Gestión Hotelera

-- Enum types
CREATE TYPE room_status AS ENUM ('available', 'occupied', 'cleaning', 'maintenance');
CREATE TYPE reservation_status AS ENUM ('pending', 'active', 'completed', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE payment_method AS ENUM ('nequi', 'card', 'cash', 'transfer');
CREATE TYPE cleaning_status AS ENUM ('pending', 'in_progress', 'completed');
CREATE TYPE user_role AS ENUM ('admin', 'reception', 'cleaning');
CREATE TYPE subscription_plan AS ENUM ('basic', 'pro', 'enterprise');

-- Hotels table
CREATE TABLE IF NOT EXISTS hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  checkin_time TIME DEFAULT '14:00',
  checkout_time TIME DEFAULT '12:00',
  subscription_plan subscription_plan DEFAULT 'basic',
  is_active BOOLEAN DEFAULT true,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hotel users/staff table
CREATE TABLE IF NOT EXISTS hotel_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'reception',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(hotel_id, user_id)
);

-- Room types table
CREATE TABLE IF NOT EXISTS room_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  capacity INT DEFAULT 2,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_type_id UUID REFERENCES room_types(id) ON DELETE SET NULL,
  number TEXT NOT NULL,
  floor INT DEFAULT 1,
  status room_status DEFAULT 'available',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(hotel_id, number)
);

-- Guests table
CREATE TABLE IF NOT EXISTS guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  document_type TEXT DEFAULT 'CC',
  document_number TEXT,
  phone TEXT,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reservations table
CREATE TABLE IF NOT EXISTS reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES guests(id) ON DELETE SET NULL,
  guest_name TEXT NOT NULL,
  guest_phone TEXT,
  guest_email TEXT,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  check_in_time TIME,
  check_out_time TIME,
  status reservation_status DEFAULT 'pending',
  total_amount DECIMAL(10,2),
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  method payment_method NOT NULL,
  status payment_status DEFAULT 'pending',
  reference TEXT,
  nequi_phone TEXT,
  notes TEXT,
  processed_by UUID REFERENCES auth.users(id),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cleaning tasks table
CREATE TABLE IF NOT EXISTS cleaning_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  reservation_id UUID REFERENCES reservations(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES auth.users(id),
  status cleaning_status DEFAULT 'pending',
  priority INT DEFAULT 1,
  notes TEXT,
  scheduled_date DATE DEFAULT CURRENT_DATE,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_rooms_hotel_id ON rooms(hotel_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_reservations_hotel_id ON reservations(hotel_id);
CREATE INDEX IF NOT EXISTS idx_reservations_room_id ON reservations(room_id);
CREATE INDEX IF NOT EXISTS idx_reservations_dates ON reservations(check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_payments_hotel_id ON payments(hotel_id);
CREATE INDEX IF NOT EXISTS idx_payments_reservation_id ON payments(reservation_id);
CREATE INDEX IF NOT EXISTS idx_cleaning_tasks_hotel_id ON cleaning_tasks(hotel_id);
CREATE INDEX IF NOT EXISTS idx_cleaning_tasks_room_id ON cleaning_tasks(room_id);
CREATE INDEX IF NOT EXISTS idx_cleaning_tasks_status ON cleaning_tasks(status);
CREATE INDEX IF NOT EXISTS idx_cleaning_tasks_date ON cleaning_tasks(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_hotel_users_hotel_id ON hotel_users(hotel_id);
CREATE INDEX IF NOT EXISTS idx_hotel_users_user_id ON hotel_users(user_id);

-- Enable Row Level Security
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotel_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cleaning_tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Hotels: Users can see hotels they own or work at
CREATE POLICY "hotels_select" ON hotels FOR SELECT USING (
  owner_id = auth.uid() OR 
  id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "hotels_insert" ON hotels FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "hotels_update" ON hotels FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "hotels_delete" ON hotels FOR DELETE USING (owner_id = auth.uid());

-- Hotel users: Admins can manage staff
CREATE POLICY "hotel_users_select" ON hotel_users FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  user_id = auth.uid()
);
CREATE POLICY "hotel_users_insert" ON hotel_users FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);
CREATE POLICY "hotel_users_update" ON hotel_users FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);
CREATE POLICY "hotel_users_delete" ON hotel_users FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);

-- Room types: Hotel staff can view, admins can manage
CREATE POLICY "room_types_select" ON room_types FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "room_types_insert" ON room_types FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);
CREATE POLICY "room_types_update" ON room_types FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);
CREATE POLICY "room_types_delete" ON room_types FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);

-- Rooms: Hotel staff can view and update status
CREATE POLICY "rooms_select" ON rooms FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "rooms_insert" ON rooms FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);
CREATE POLICY "rooms_update" ON rooms FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "rooms_delete" ON rooms FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);

-- Guests: Hotel staff can manage
CREATE POLICY "guests_select" ON guests FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "guests_insert" ON guests FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "guests_update" ON guests FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "guests_delete" ON guests FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);

-- Reservations: Hotel staff can manage
CREATE POLICY "reservations_select" ON reservations FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "reservations_insert" ON reservations FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "reservations_update" ON reservations FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "reservations_delete" ON reservations FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);

-- Payments: Hotel staff can manage
CREATE POLICY "payments_select" ON payments FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "payments_insert" ON payments FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "payments_update" ON payments FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "payments_delete" ON payments FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);

-- Cleaning tasks: Hotel staff can manage
CREATE POLICY "cleaning_tasks_select" ON cleaning_tasks FOR SELECT USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "cleaning_tasks_insert" ON cleaning_tasks FOR INSERT WITH CHECK (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "cleaning_tasks_update" ON cleaning_tasks FOR UPDATE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid()) OR
  hotel_id IN (SELECT hotel_id FROM hotel_users WHERE user_id = auth.uid())
);
CREATE POLICY "cleaning_tasks_delete" ON cleaning_tasks FOR DELETE USING (
  hotel_id IN (SELECT id FROM hotels WHERE owner_id = auth.uid())
);
