import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get hotel user data
  const { data: hotelUser } = await supabase
    .from("hotel_users")
    .select(`
      *,
      hotel:hotels(*)
    `)
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single()

  if (!hotelUser || !hotelUser.hotel) {
    redirect("/auth/login")
  }

  return (
    <DashboardShell user={hotelUser} hotel={hotelUser.hotel}>
      {children}
    </DashboardShell>
  )
}
