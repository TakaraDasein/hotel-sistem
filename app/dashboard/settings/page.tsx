import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SettingsProfile } from "@/components/settings/settings-profile"
import { SettingsHotel } from "@/components/settings/settings-hotel"
import { SettingsTeam } from "@/components/settings/settings-team"

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: hotelUser } = await supabase
    .from("hotel_users")
    .select(`
      *,
      hotel:hotels(*)
    `)
    .eq("user_id", user.id)
    .single()

  if (!hotelUser || !hotelUser.hotel) redirect("/auth/login")

  // Get team members
  const { data: teamMembers } = await supabase
    .from("hotel_users")
    .select("*")
    .eq("hotel_id", hotelUser.hotel_id)
    .order("created_at")

  return (
    <div className="p-4 pb-24">
      <div className="mb-6">
        <h1 className="text-xl font-bold">Configuracion</h1>
        <p className="text-sm text-muted-foreground">Gestiona tu perfil y hotel</p>
      </div>

      <div className="space-y-6">
        <SettingsProfile user={hotelUser} />
        <SettingsHotel hotel={hotelUser.hotel} />
        {hotelUser.role === "admin" && (
          <SettingsTeam 
            hotelId={hotelUser.hotel_id} 
            teamMembers={teamMembers || []} 
          />
        )}
      </div>
    </div>
  )
}
