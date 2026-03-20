import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ReservationsList } from "@/components/reservations/reservations-list"
import { ReservationsHeader } from "@/components/reservations/reservations-header"

export default async function ReservationsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: hotelUser } = await supabase
    .from("hotel_users")
    .select("hotel_id")
    .eq("user_id", user.id)
    .single()

  if (!hotelUser) redirect("/auth/login")

  const hotelId = hotelUser.hotel_id

  // Get reservations
  const { data: reservations } = await supabase
    .from("reservations")
    .select(`
      *,
      room:rooms(room_number, floor, status),
      guest:guests(full_name, phone, email)
    `)
    .eq("hotel_id", hotelId)
    .order("check_in_date", { ascending: true })

  // Get rooms for creating new reservations
  const { data: rooms } = await supabase
    .from("rooms")
    .select(`
      *,
      room_type:room_types(name, base_price)
    `)
    .eq("hotel_id", hotelId)
    .order("room_number")

  return (
    <div className="p-4">
      <ReservationsHeader hotelId={hotelId} rooms={rooms || []} />
      <ReservationsList reservations={reservations || []} hotelId={hotelId} />
    </div>
  )
}
