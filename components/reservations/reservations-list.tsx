"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Calendar, User, Phone, MoreVertical, CheckCircle, XCircle, Play } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { createClient } from "@/lib/supabase/client"
import type { Reservation, Room, Guest, ReservationStatus } from "@/lib/types/database"

type ReservationWithRelations = Reservation & {
  room: Pick<Room, "room_number" | "floor" | "status"> | null
  guest: Pick<Guest, "full_name" | "phone" | "email"> | null
}

interface ReservationsListProps {
  reservations: ReservationWithRelations[]
  hotelId: string
}

const statusConfig: Record<ReservationStatus, { label: string; className: string }> = {
  pending: { label: "Pendiente", className: "bg-warning/10 text-warning hover:bg-warning/20" },
  confirmed: { label: "Confirmada", className: "bg-primary/10 text-primary hover:bg-primary/20" },
  active: { label: "Activa", className: "bg-success/10 text-success hover:bg-success/20" },
  completed: { label: "Completada", className: "bg-muted text-muted-foreground" },
  cancelled: { label: "Cancelada", className: "bg-destructive/10 text-destructive" },
}

export function ReservationsList({ reservations, hotelId }: ReservationsListProps) {
  const router = useRouter()
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState<ReservationWithRelations | null>(null)

  const pendingReservations = reservations.filter(r => r.status === "pending" || r.status === "confirmed")
  const activeReservations = reservations.filter(r => r.status === "active")
  const completedReservations = reservations.filter(r => r.status === "completed" || r.status === "cancelled")

  const updateReservationStatus = async (reservation: ReservationWithRelations, newStatus: ReservationStatus) => {
    const supabase = createClient()

    try {
      // Update reservation status
      const { error: reservationError } = await supabase
        .from("reservations")
        .update({ status: newStatus })
        .eq("id", reservation.id)

      if (reservationError) throw reservationError

      // If activating, update room to occupied
      if (newStatus === "active") {
        await supabase
          .from("rooms")
          .update({ status: "occupied" })
          .eq("id", reservation.room_id)
        
        // Create cleaning task for checkout
        const { data: { user } } = await supabase.auth.getUser()
        await supabase
          .from("cleaning_tasks")
          .insert({
            hotel_id: hotelId,
            room_id: reservation.room_id,
            task_type: "checkout",
            status: "pending",
            priority: 1,
            scheduled_for: reservation.check_out_date,
          })
      }

      // If completing, update room to cleaning
      if (newStatus === "completed") {
        await supabase
          .from("rooms")
          .update({ status: "cleaning" })
          .eq("id", reservation.room_id)
      }

      // If cancelled, ensure room is available
      if (newStatus === "cancelled") {
        await supabase
          .from("rooms")
          .update({ status: "available" })
          .eq("id", reservation.room_id)
      }

      toast.success(
        newStatus === "active" ? "Check-in realizado" :
        newStatus === "completed" ? "Check-out realizado" :
        newStatus === "cancelled" ? "Reserva cancelada" :
        "Reserva actualizada"
      )
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al actualizar la reserva")
    }
  }

  const handleCancel = async () => {
    if (selectedReservation) {
      await updateReservationStatus(selectedReservation, "cancelled")
      setCancelDialogOpen(false)
      setSelectedReservation(null)
    }
  }

  const ReservationCard = ({ reservation }: { reservation: ReservationWithRelations }) => {
    const status = statusConfig[reservation.status]
    const checkIn = new Date(reservation.check_in_date)
    const checkOut = new Date(reservation.check_out_date)
    const isToday = checkIn.toDateString() === new Date().toDateString()

    return (
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="flex items-stretch">
            {/* Room Number */}
            <div className="flex w-16 flex-shrink-0 flex-col items-center justify-center bg-primary/5 p-3">
              <span className="text-lg font-bold text-primary">
                {reservation.room?.room_number || "---"}
              </span>
              <span className="text-[10px] text-muted-foreground">
                Piso {reservation.room?.floor || "-"}
              </span>
            </div>

            {/* Details */}
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {reservation.guest?.full_name || "Sin nombre"}
                  </span>
                </div>
                <Badge className={status.className}>{status.label}</Badge>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>
                    {isToday ? "Hoy" : checkIn.toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
                    {" - "}
                    {checkOut.toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
                  </span>
                </div>
                {reservation.guest?.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    <span>{reservation.guest.phone}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-primary">
                  ${reservation.total_amount.toLocaleString()}
                </span>

                <div className="flex items-center gap-2">
                  {reservation.status === "pending" && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateReservationStatus(reservation, "confirmed")}
                    >
                      Confirmar
                    </Button>
                  )}
                  {(reservation.status === "pending" || reservation.status === "confirmed") && (
                    <Button 
                      size="sm"
                      onClick={() => updateReservationStatus(reservation, "active")}
                    >
                      <Play className="mr-1 h-3 w-3" />
                      Check-in
                    </Button>
                  )}
                  {reservation.status === "active" && (
                    <Button 
                      size="sm"
                      onClick={() => updateReservationStatus(reservation, "completed")}
                    >
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Check-out
                    </Button>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Ver detalles</DropdownMenuItem>
                      <DropdownMenuItem>Editar</DropdownMenuItem>
                      <DropdownMenuItem>Agregar pago</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => {
                          setSelectedReservation(reservation)
                          setCancelDialogOpen(true)
                        }}
                        disabled={reservation.status === "cancelled" || reservation.status === "completed"}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Cancelar reserva
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Calendar className="mb-3 h-12 w-12 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )

  return (
    <>
      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="mb-4 grid w-full grid-cols-3">
          <TabsTrigger value="pending">
            Pendientes ({pendingReservations.length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Activas ({activeReservations.length})
          </TabsTrigger>
          <TabsTrigger value="history">
            Historial ({completedReservations.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-3">
          {pendingReservations.length === 0 ? (
            <EmptyState message="No hay reservas pendientes" />
          ) : (
            pendingReservations.map((reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} />
            ))
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-3">
          {activeReservations.length === 0 ? (
            <EmptyState message="No hay reservas activas" />
          ) : (
            activeReservations.map((reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} />
            ))
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-3">
          {completedReservations.length === 0 ? (
            <EmptyState message="No hay reservas en el historial" />
          ) : (
            completedReservations.map((reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} />
            ))
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Reserva</AlertDialogTitle>
            <AlertDialogDescription>
              Esta accion cancelara la reserva de {selectedReservation?.guest?.full_name} 
              en la habitacion {selectedReservation?.room?.room_number}. 
              Esta accion no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Cancelar Reserva
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
