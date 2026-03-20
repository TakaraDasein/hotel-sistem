"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Building2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import type { Hotel } from "@/lib/types/database"

const hotelSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  city: z.string().min(2, "La ciudad es requerida"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Email invalido").optional().or(z.literal("")),
})

type HotelForm = z.infer<typeof hotelSchema>

interface SettingsHotelProps {
  hotel: Hotel
}

export function SettingsHotel({ hotel }: SettingsHotelProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<HotelForm>({
    resolver: zodResolver(hotelSchema),
    defaultValues: {
      name: hotel.name,
      city: hotel.city,
      address: hotel.address || "",
      phone: hotel.phone || "",
      email: hotel.email || "",
    },
  })

  const onSubmit = async (data: HotelForm) => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from("hotels")
        .update({
          name: data.name,
          city: data.city,
          address: data.address || null,
          phone: data.phone || null,
          email: data.email || null,
        })
        .eq("id", hotel.id)

      if (error) throw error

      toast.success("Hotel actualizado")
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al actualizar el hotel")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Mi Hotel</CardTitle>
              <CardDescription>Informacion de tu establecimiento</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="capitalize">
            Plan {hotel.plan}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel>Nombre del Hotel</FieldLabel>
              <Input {...register("name")} />
              {errors.name && <FieldError>{errors.name.message}</FieldError>}
            </Field>
            <Field>
              <FieldLabel>Ciudad</FieldLabel>
              <Input {...register("city")} />
              {errors.city && <FieldError>{errors.city.message}</FieldError>}
            </Field>
            <Field>
              <FieldLabel>Direccion</FieldLabel>
              <Input {...register("address")} placeholder="Calle 123 #45-67" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Telefono</FieldLabel>
                <Input type="tel" {...register("phone")} />
              </Field>
              <Field>
                <FieldLabel>Email</FieldLabel>
                <Input type="email" {...register("email")} />
                {errors.email && <FieldError>{errors.email.message}</FieldError>}
              </Field>
            </div>
          </FieldGroup>
          <Button type="submit" className="mt-4" disabled={isLoading || !isDirty}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cambios
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
