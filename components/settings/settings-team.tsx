"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Users, Plus, Loader2, MoreVertical, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import type { HotelUser, UserRole } from "@/lib/types/database"

const inviteSchema = z.object({
  email: z.string().email("Email invalido"),
  full_name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  role: z.enum(["admin", "reception", "cleaning"]),
  phone: z.string().optional(),
})

type InviteForm = z.infer<typeof inviteSchema>

interface SettingsTeamProps {
  hotelId: string
  teamMembers: HotelUser[]
}

const roleLabels: Record<UserRole, string> = {
  admin: "Administrador",
  reception: "Recepcion",
  cleaning: "Aseo",
}

export function SettingsTeam({ hotelId, teamMembers }: SettingsTeamProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      role: "reception",
    },
  })

  const onSubmit = async (data: InviteForm) => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Create auth user (they'll need to confirm email)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: Math.random().toString(36).slice(-12), // Temporary password
        options: {
          emailRedirectTo: `${window.location.origin}/auth/login`,
        },
      })

      if (authError) {
        if (authError.message.includes("already registered")) {
          toast.error("Este email ya esta registrado")
        } else {
          throw authError
        }
        return
      }

      if (!authData.user) {
        throw new Error("No se pudo crear el usuario")
      }

      // Create hotel user
      const { error: userError } = await supabase
        .from("hotel_users")
        .insert({
          hotel_id: hotelId,
          user_id: authData.user.id,
          full_name: data.full_name,
          role: data.role,
          phone: data.phone || null,
        })

      if (userError) throw userError

      toast.success("Invitacion enviada. El usuario recibira un email para confirmar.")
      setIsOpen(false)
      reset()
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al invitar usuario")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("hotel_users")
        .update({ is_active: !isActive })
        .eq("id", userId)

      if (error) throw error

      toast.success(isActive ? "Usuario desactivado" : "Usuario activado")
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al actualizar usuario")
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Equipo</CardTitle>
              <CardDescription>Gestiona los usuarios de tu hotel</CardDescription>
            </div>
          </div>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Invitar
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh]">
              <SheetHeader>
                <SheetTitle>Invitar Usuario</SheetTitle>
                <SheetDescription>
                  Agrega un nuevo miembro a tu equipo
                </SheetDescription>
              </SheetHeader>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
                <FieldGroup>
                  <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input type="email" placeholder="usuario@email.com" {...register("email")} />
                    {errors.email && <FieldError>{errors.email.message}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel>Nombre Completo</FieldLabel>
                    <Input placeholder="Juan Perez" {...register("full_name")} />
                    {errors.full_name && <FieldError>{errors.full_name.message}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel>Rol</FieldLabel>
                    <Select 
                      defaultValue="reception"
                      onValueChange={(value) => setValue("role", value as UserRole)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrador</SelectItem>
                        <SelectItem value="reception">Recepcion</SelectItem>
                        <SelectItem value="cleaning">Personal de Aseo</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Telefono (opcional)</FieldLabel>
                    <Input type="tel" placeholder="300 123 4567" {...register("phone")} />
                  </Field>
                </FieldGroup>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Enviar Invitacion
                </Button>
              </form>
            </SheetContent>
          </Sheet>
        </div>
      </CardHeader>
      <CardContent>
        {teamMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <UserPlus className="mb-3 h-12 w-12 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No hay miembros en el equipo</p>
          </div>
        ) : (
          <div className="space-y-3">
            {teamMembers.map((member) => (
              <div 
                key={member.id} 
                className="flex items-center justify-between rounded-lg border bg-card p-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={member.is_active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}>
                      {member.full_name.split(" ").map(n => n[0]).join("").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{member.full_name}</span>
                      {!member.is_active && (
                        <Badge variant="outline" className="text-muted-foreground">Inactivo</Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {roleLabels[member.role]}
                    </span>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Editar</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => toggleUserStatus(member.id, member.is_active)}
                    >
                      {member.is_active ? "Desactivar" : "Activar"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
