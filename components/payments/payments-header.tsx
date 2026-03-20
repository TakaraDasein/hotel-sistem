"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Loader2, Smartphone, CreditCard, Banknote, Building2 } from "lucide-react"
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import type { PaymentMethod, Reservation, Room, Guest } from "@/lib/types/database"

const paymentSchema = z.object({
  reservation_id: z.string().min(1, "Selecciona una reserva"),
  amount: z.coerce.number().min(1, "El monto debe ser mayor a 0"),
  method: z.enum(["nequi", "card", "cash", "transfer"]),
  reference: z.string().optional(),
  notes: z.string().optional(),
})

type PaymentForm = z.infer<typeof paymentSchema>

type ReservationWithRelations = Pick<Reservation, "id" | "total_amount"> & {
  room: Pick<Room, "room_number"> | null
  guest: Pick<Guest, "full_name"> | null
}

interface PaymentsHeaderProps {
  hotelId: string
  reservations: ReservationWithRelations[]
}

const paymentMethods: { value: PaymentMethod; label: string; icon: typeof Smartphone }[] = [
  { value: "nequi", label: "Nequi", icon: Smartphone },
  { value: "card", label: "Datafono", icon: CreditCard },
  { value: "cash", label: "Efectivo", icon: Banknote },
  { value: "transfer", label: "Transferencia", icon: Building2 },
]

export function PaymentsHeader({ hotelId, reservations }: PaymentsHeaderProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      method: "nequi",
    },
  })

  const selectedMethod = watch("method")
  const selectedReservationId = watch("reservation_id")
  const selectedReservation = reservations.find(r => r.id === selectedReservationId)

  const onSubmit = async (data: PaymentForm) => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("No user")

      const { error } = await supabase
        .from("payments")
        .insert({
          hotel_id: hotelId,
          reservation_id: data.reservation_id,
          amount: data.amount,
          method: data.method,
          status: data.method === "nequi" ? "pending" : "completed",
          reference: data.reference || null,
          notes: data.notes || null,
          processed_by: user.id,
        })

      if (error) throw error

      toast.success(
        data.method === "nequi" 
          ? "Pago registrado. Verifica en tu app Nequi." 
          : "Pago registrado exitosamente"
      )
      setIsOpen(false)
      reset()
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al registrar el pago")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold">Pagos</h1>
        <p className="text-sm text-muted-foreground">Registra y gestiona pagos</p>
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Pago
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Registrar Pago</SheetTitle>
            <SheetDescription>
              Registra un nuevo pago para una reserva
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
            <FieldGroup>
              <Field>
                <FieldLabel>Reserva</FieldLabel>
                <Select onValueChange={(value) => {
                  setValue("reservation_id", value)
                  const reservation = reservations.find(r => r.id === value)
                  if (reservation) {
                    setValue("amount", reservation.total_amount)
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una reserva" />
                  </SelectTrigger>
                  <SelectContent>
                    {reservations.length === 0 ? (
                      <SelectItem value="none" disabled>No hay reservas activas</SelectItem>
                    ) : (
                      reservations.map((reservation) => (
                        <SelectItem key={reservation.id} value={reservation.id}>
                          Hab. {reservation.room?.room_number} - {reservation.guest?.full_name} 
                          (${reservation.total_amount.toLocaleString()})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {errors.reservation_id && <FieldError>{errors.reservation_id.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel>Metodo de Pago</FieldLabel>
                <RadioGroup
                  value={selectedMethod}
                  onValueChange={(value) => setValue("method", value as PaymentMethod)}
                  className="grid grid-cols-2 gap-3"
                >
                  {paymentMethods.map((method) => (
                    <Label
                      key={method.value}
                      htmlFor={method.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                        selectedMethod === method.value 
                          ? "border-primary bg-primary/5" 
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <RadioGroupItem value={method.value} id={method.value} className="sr-only" />
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        selectedMethod === method.value 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-muted"
                      }`}>
                        <method.icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium">{method.label}</span>
                    </Label>
                  ))}
                </RadioGroup>
              </Field>

              <Field>
                <FieldLabel>Monto</FieldLabel>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input 
                    type="number" 
                    className="pl-7" 
                    placeholder="100000"
                    {...register("amount")} 
                  />
                </div>
                {errors.amount && <FieldError>{errors.amount.message}</FieldError>}
              </Field>

              {(selectedMethod === "nequi" || selectedMethod === "transfer") && (
                <Field>
                  <FieldLabel>
                    {selectedMethod === "nequi" ? "Numero Nequi del Cliente" : "Referencia"}
                  </FieldLabel>
                  <Input 
                    placeholder={selectedMethod === "nequi" ? "300 123 4567" : "Numero de referencia"}
                    {...register("reference")} 
                  />
                </Field>
              )}

              <Field>
                <FieldLabel>Notas (opcional)</FieldLabel>
                <Textarea placeholder="Notas adicionales..." {...register("notes")} />
              </Field>
            </FieldGroup>

            {selectedMethod === "nequi" && (
              <div className="rounded-lg bg-primary/5 p-4">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Nota:</strong> El pago quedara en estado 
                  &ldquo;Pendiente&rdquo; hasta que verifiques la transferencia en tu app Nequi.
                </p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar Pago
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
