import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PaymentsHeader } from "@/components/payments/payments-header"
import { PaymentsList } from "@/components/payments/payments-list"
import { PaymentsStats } from "@/components/payments/payments-stats"

export default async function PaymentsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: hotelUser } = await supabase
    .from("hotel_users")
    .select("hotel_id, role")
    .eq("user_id", user.id)
    .single()

  if (!hotelUser) redirect("/auth/login")

  const hotelId = hotelUser.hotel_id

  // Get payments
  const { data: payments } = await supabase
    .from("payments")
    .select(`
      *,
      reservation:reservations(
        id,
        room:rooms(room_number),
        guest:guests(full_name)
      )
    `)
    .eq("hotel_id", hotelId)
    .order("created_at", { ascending: false })

  // Get pending reservations for new payments
  const { data: pendingReservations } = await supabase
    .from("reservations")
    .select(`
      id,
      total_amount,
      room:rooms(room_number),
      guest:guests(full_name)
    `)
    .eq("hotel_id", hotelId)
    .in("status", ["pending", "confirmed", "active"])

  // Calculate stats
  const totalPayments = payments?.reduce((sum, p) => 
    p.status === "completed" ? sum + p.amount : sum, 0) || 0
  const pendingPayments = payments?.filter(p => p.status === "pending").length || 0
  const todayPayments = payments?.filter(p => {
    const today = new Date().toDateString()
    return new Date(p.created_at).toDateString() === today && p.status === "completed"
  }).reduce((sum, p) => sum + p.amount, 0) || 0

  return (
    <div className="p-4">
      <PaymentsHeader 
        hotelId={hotelId}
        reservations={pendingReservations || []}
      />
      <PaymentsStats 
        totalPayments={totalPayments}
        pendingCount={pendingPayments}
        todayPayments={todayPayments}
      />
      <PaymentsList 
        payments={payments || []}
        hotelId={hotelId}
      />
    </div>
  )
}
