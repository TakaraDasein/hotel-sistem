import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { DashboardAlerts } from "@/components/dashboard/dashboard-alerts"
import { DashboardReservations } from "@/components/dashboard/dashboard-reservations"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Get hotel user data
  const { data: hotelUser } = await supabase
    .from("hotel_users")
    .select("hotel_id")
    .eq("user_id", user.id)
    .single()

  if (!hotelUser) redirect("/auth/login")

  const hotelId = hotelUser.hotel_id
  const today = new Date().toISOString().split("T")[0]

  // Get dashboard stats in parallel
  const [
    { count: totalRooms },
    { count: occupiedRooms },
    { count: cleaningRooms },
    { count: todayCheckIns },
    { count: todayCheckOuts },
    { count: pendingPayments },
    { count: pendingTasks },
    { data: activeReservations },
  ] = await Promise.all([
    supabase.from("rooms").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId),
    supabase.from("rooms").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId).eq("status", "occupied"),
    supabase.from("rooms").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId).eq("status", "cleaning"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId).eq("check_in_date", today).in("status", ["pending", "confirmed"]),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId).eq("check_out_date", today).eq("status", "active"),
    supabase.from("payments").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId).eq("status", "pending"),
    supabase.from("cleaning_tasks").select("*", { count: "exact", head: true }).eq("hotel_id", hotelId).in("status", ["pending", "in_progress"]),
    supabase
      .from("reservations")
      .select(`
        *,
        room:rooms(room_number, floor),
        guest:guests(full_name, phone)
      `)
      .eq("hotel_id", hotelId)
      .in("status", ["pending", "confirmed", "active"])
      .order("check_in_date", { ascending: true })
      .limit(10),
  ])

  const stats = {
    totalRooms: totalRooms || 0,
    occupiedRooms: occupiedRooms || 0,
    availableRooms: (totalRooms || 0) - (occupiedRooms || 0) - (cleaningRooms || 0),
    cleaningRooms: cleaningRooms || 0,
    todayCheckIns: todayCheckIns || 0,
    todayCheckOuts: todayCheckOuts || 0,
    pendingPayments: pendingPayments || 0,
    pendingTasks: pendingTasks || 0,
  }

  const alerts = []
  if (stats.pendingPayments > 0) {
    alerts.push({ type: "warning" as const, message: `${stats.pendingPayments} pagos pendientes por verificar` })
  }
  if (stats.todayCheckIns > 0) {
    alerts.push({ type: "info" as const, message: `${stats.todayCheckIns} check-ins programados para hoy` })
  }
  if (stats.pendingTasks > 0) {
    alerts.push({ type: "info" as const, message: `${stats.pendingTasks} tareas de aseo pendientes` })
  }

  return (
    <div className="p-4">
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("es-CO", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <DashboardStats stats={stats} />
      
      {alerts.length > 0 && <DashboardAlerts alerts={alerts} />}
      
      <DashboardReservations reservations={activeReservations || []} />
    </div>
  )
}
