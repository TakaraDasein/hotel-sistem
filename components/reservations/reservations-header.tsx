"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import type { Room, RoomType } from "@/lib/types/database"

const reservationSchema = z.object({
  room_id: z.string().min(1, "Selecciona una habitacion"),
  guest_name: z.string().min(2, "El nombre es requerido"),
  guest_phone: z.string().optional(),
  guest_email: z.string().email("Email invalido").optional().or(z.literal("")),
  check_in_date: z.string().min(1, "Fecha de entrada requerida"),
  check_out_date: z.string().min(1, "Fecha de salida requerida"),
  adults: z.coerce.number().min(1, "Minimo 1 adulto"),
  children: z.coerce.number().min(0).default(0),
  total_amount: z.coerce.number().min(0, "Monto invalido"),
  notes: z.string().optional(),
})

type ReservationForm = z.infer<typeof reservationSchema>

type RoomWithType = Room & {
  room_type: Pick<RoomType, "name" | "base_price"> | null
}

interface ReservationsHeaderProps {
  hotelId: string
  rooms: RoomWithType[]
}

export function ReservationsHeader({ hotelId, rooms }: ReservationsHeaderProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const availableRooms = rooms.filter(r => r.status === "available")

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReservationForm>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      adults: 1,
      children: 0,
      total_amount: 0,
      check_in_date: new Date().toISOString().split("T")[0],
      check_out_date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    },
  })

  const selectedRoomId = watch("room_id")
  const selectedRoom = rooms.find(r => r.id === selectedRoomId)

  const onSubmit = async (data: ReservationForm) => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Create guest
      const { data: guest, error: guestError } = await supabase
        .from("guests")
        .insert({
          hotel_id: hotelId,
          full_name: data.guest_name,
          phone: data.guest_phone || null,
          email: data.guest_email || null,
        })
        .select()
        .single()

      if (guestError) throw guestError

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("No user")

      // Create reservation
      const { error: reservationError } = await supabase
        .from("reservations")
        .insert({
          hotel_id: hotelId,
          room_id: data.room_id,
          guest_id: guest.id,
          check_in_date: data.check_in_date,
          check_out_date: data.check_out_date,
          adults: data.adults,
          children: data.children || 0,
          total_amount: data.total_amount,
          notes: data.notes || null,
          status: "pending",
          created_by: user.id,
        })

      if (reservationError) throw reservationError

      toast.success("Reserva creada exitosamente")
      setIsOpen(false)
      reset()
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al crear la reserva")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold">Reservas</h1>
        <p className="text-sm text-muted-foreground">Gestiona las reservas de tu hotel</p>
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nueva
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Nueva Reserva</SheetTitle>
            <SheetDescription>
              Crea una nueva reserva para tu hotel
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
            <FieldGroup>
              <Field>
                <FieldLabel>Habitacion</FieldLabel>
                <Select onValueChange={(value) => {
                  setValue("room_id", value)
                  const room = rooms.find(r => r.id === value)
                  if (room?.room_type?.base_price) {
                    setValue("total_amount", room.room_type.base_price)
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona habitacion" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRooms.length === 0 ? (
                      <SelectItem value="none" disabled>No hay habitaciones disponibles</SelectItem>
                    ) : (
                      availableRooms.map((room) => (
                        <SelectItem key={room.id} value={room.id}>
                          {room.room_number} - {room.room_type?.name} (${room.room_type?.base_price?.toLocaleString()})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {errors.room_id && <FieldError>{errors.room_id.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel>Nombre del Huesped</FieldLabel>
                <Input placeholder="Juan Perez" {...register("guest_name")} />
                {errors.guest_name && <FieldError>{errors.guest_name.message}</FieldError>}
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel>Telefono</FieldLabel>
                  <Input type="tel" placeholder="300 123 4567" {...register("guest_phone")} />
                </Field>
                <Field>
                  <FieldLabel>Email (opcional)</FieldLabel>
                  <Input type="email" placeholder="email@ejemplo.com" {...register("guest_email")} />
                  {errors.guest_email && <FieldError>{errors.guest_email.message}</FieldError>}
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel>Fecha Entrada</FieldLabel>
                  <Input type="date" {...register("check_in_date")} />
                  {errors.check_in_date && <FieldError>{errors.check_in_date.message}</FieldError>}
                </Field>
                <Field>
                  <FieldLabel>Fecha Salida</FieldLabel>
                  <Input type="date" {...register("check_out_date")} />
                  {errors.check_out_date && <FieldError>{errors.check_out_date.message}</FieldError>}
                </Field>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Field>
                  <FieldLabel>Adultos</FieldLabel>
                  <Input type="number" min="1" {...register("adults")} />
                  {errors.adults && <FieldError>{errors.adults.message}</FieldError>}
                </Field>
                <Field>
                  <FieldLabel>Ninos</FieldLabel>
                  <Input type="number" min="0" {...register("children")} />
                </Field>
                <Field>
                  <FieldLabel>Total ($)</FieldLabel>
                  <Input type="number" min="0" {...register("total_amount")} />
                  {errors.total_amount && <FieldError>{errors.total_amount.message}</FieldError>}
                </Field>
              </div>

              <Field>
                <FieldLabel>Notas (opcional)</FieldLabel>
                <Textarea placeholder="Instrucciones especiales..." {...register("notes")} />
              </Field>
            </FieldGroup>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Reserva
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
