"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { User, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { createClient } from "@/lib/supabase/client"
import type { HotelUser } from "@/lib/types/database"

const profileSchema = z.object({
  full_name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  phone: z.string().optional(),
})

type ProfileForm = z.infer<typeof profileSchema>

interface SettingsProfileProps {
  user: HotelUser
}

export function SettingsProfile({ user }: SettingsProfileProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user.full_name,
      phone: user.phone || "",
    },
  })

  const onSubmit = async (data: ProfileForm) => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from("hotel_users")
        .update({
          full_name: data.full_name,
          phone: data.phone || null,
        })
        .eq("id", user.id)

      if (error) throw error

      toast.success("Perfil actualizado")
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al actualizar el perfil")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Mi Perfil</CardTitle>
            <CardDescription>Actualiza tu informacion personal</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel>Nombre Completo</FieldLabel>
              <Input {...register("full_name")} />
              {errors.full_name && <FieldError>{errors.full_name.message}</FieldError>}
            </Field>
            <Field>
              <FieldLabel>Telefono</FieldLabel>
              <Input type="tel" {...register("phone")} />
            </Field>
            <Field>
              <FieldLabel>Rol</FieldLabel>
              <Input 
                value={
                  user.role === "admin" ? "Administrador" :
                  user.role === "reception" ? "Recepcion" :
                  "Personal de Aseo"
                } 
                disabled 
              />
            </Field>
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
