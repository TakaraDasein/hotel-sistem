"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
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
import type { Room, HotelUser, CleaningTaskType } from "@/lib/types/database"

const taskSchema = z.object({
  room_id: z.string().min(1, "Selecciona una habitacion"),
  assigned_to: z.string().optional(),
  task_type: z.enum(["checkout", "daily", "deep", "turndown"]),
  priority: z.coerce.number().min(1).max(3).default(2),
  notes: z.string().optional(),
})

type TaskForm = z.infer<typeof taskSchema>

interface CleaningHeaderProps {
  hotelId: string
  rooms: Pick<Room, "id" | "room_number" | "floor" | "status">[]
  staff: Pick<HotelUser, "id" | "full_name" | "role">[]
}

const taskTypes: { value: CleaningTaskType; label: string }[] = [
  { value: "checkout", label: "Check-out" },
  { value: "daily", label: "Limpieza Diaria" },
  { value: "deep", label: "Limpieza Profunda" },
  { value: "turndown", label: "Turndown" },
]

export function CleaningHeader({ hotelId, rooms, staff }: CleaningHeaderProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TaskForm>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      task_type: "daily",
      priority: 2,
    },
  })

  const onSubmit = async (data: TaskForm) => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      const { error } = await supabase
        .from("cleaning_tasks")
        .insert({
          hotel_id: hotelId,
          room_id: data.room_id,
          assigned_to: data.assigned_to || null,
          task_type: data.task_type,
          priority: data.priority,
          notes: data.notes || null,
          status: "pending",
          scheduled_for: new Date().toISOString(),
        })

      if (error) throw error

      toast.success("Tarea creada exitosamente")
      setIsOpen(false)
      reset()
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al crear la tarea")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold">Tareas de Aseo</h1>
        <p className="text-sm text-muted-foreground">Gestiona las tareas de limpieza</p>
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nueva
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader>
            <SheetTitle>Nueva Tarea</SheetTitle>
            <SheetDescription>
              Crea una nueva tarea de limpieza
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
            <FieldGroup>
              <Field>
                <FieldLabel>Habitacion</FieldLabel>
                <Select onValueChange={(value) => setValue("room_id", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona habitacion" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.room_number} - Piso {room.floor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.room_id && <FieldError>{errors.room_id.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel>Tipo de Tarea</FieldLabel>
                <Select 
                  defaultValue="daily"
                  onValueChange={(value) => setValue("task_type", value as CleaningTaskType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {taskTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Asignar a (opcional)</FieldLabel>
                <Select onValueChange={(value) => setValue("assigned_to", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Prioridad</FieldLabel>
                <Select 
                  defaultValue="2"
                  onValueChange={(value) => setValue("priority", parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">Alta</SelectItem>
                    <SelectItem value="2">Normal</SelectItem>
                    <SelectItem value="1">Baja</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Notas (opcional)</FieldLabel>
                <Textarea placeholder="Instrucciones especiales..." {...register("notes")} />
              </Field>
            </FieldGroup>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Tarea
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
