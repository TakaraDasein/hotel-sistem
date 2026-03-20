import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CleaningHeader } from "@/components/cleaning/cleaning-header"
import { CleaningList } from "@/components/cleaning/cleaning-list"

export default async function CleaningPage() {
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

  // Get cleaning tasks
  const { data: tasks } = await supabase
    .from("cleaning_tasks")
    .select(`
      *,
      room:rooms(room_number, floor),
      assignee:hotel_users(full_name)
    `)
    .eq("hotel_id", hotelId)
    .order("priority", { ascending: false })
    .order("scheduled_for", { ascending: true })

  // Get staff for assignment
  const { data: staff } = await supabase
    .from("hotel_users")
    .select("id, full_name, role")
    .eq("hotel_id", hotelId)
    .eq("is_active", true)
    .in("role", ["admin", "cleaning"])

  // Get rooms for creating new tasks
  const { data: rooms } = await supabase
    .from("rooms")
    .select("id, room_number, floor, status")
    .eq("hotel_id", hotelId)
    .order("room_number")

  return (
    <div className="p-4">
      <CleaningHeader 
        hotelId={hotelId} 
        rooms={rooms || []} 
        staff={staff || []} 
      />
      <CleaningList 
        tasks={tasks || []} 
        staff={staff || []}
        hotelId={hotelId}
      />
    </div>
  )
}
