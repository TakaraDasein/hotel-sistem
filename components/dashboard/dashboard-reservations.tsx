"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Calendar, User } from "lucide-react"
import type { Reservation, Room, Guest } from "@/lib/types/database"

type ReservationWithRelations = Reservation & {
  room: Pick<Room, "room_number" | "floor"> | null
  guest: Pick<Guest, "full_name" | "phone"> | null
}

interface DashboardReservationsProps {
  reservations: ReservationWithRelations[]
}

const statusConfig = {
  pending: { label: "Pendiente", className: "bg-warning/10 text-warning hover:bg-warning/20" },
  confirmed: { label: "Confirmada", className: "bg-primary/10 text-primary hover:bg-primary/20" },
  active: { label: "Activa", className: "bg-success/10 text-success hover:bg-success/20" },
  completed: { label: "Completada", className: "bg-muted text-muted-foreground" },
  cancelled: { label: "Cancelada", className: "bg-destructive/10 text-destructive" },
}

export function DashboardReservations({ reservations }: DashboardReservationsProps) {
  if (reservations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Reservas Activas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Calendar className="mb-3 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No hay reservas activas</p>
            <Button variant="link" asChild className="mt-2">
              <Link href="/dashboard/reservations/new">Crear primera reserva</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Reservas Activas</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/reservations">
            Ver todas
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {reservations.map((reservation) => {
          const status = statusConfig[reservation.status]
          const checkInDate = new Date(reservation.check_in_date)
          const isToday = checkInDate.toDateString() === new Date().toDateString()

          return (
            <Link
              key={reservation.id}
              href={`/dashboard/reservations/${reservation.id}`}
              className="block"
            >
              <div className="flex items-center justify-between rounded-lg border bg-card p-3 transition-colors hover:bg-accent/5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                    {reservation.room?.room_number || "---"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <User className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        {reservation.guest?.full_name || "Sin nombre"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {isToday ? "Check-in hoy" : `Check-in ${checkInDate.toLocaleDateString("es-CO", { day: "numeric", month: "short" })}`}
                    </p>
                  </div>
                </div>
                <Badge className={status.className}>{status.label}</Badge>
              </div>
            </Link>
          )
        })}
      </CardContent>
    </Card>
  )
}
