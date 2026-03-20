"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Sparkles, User, Clock, CheckCircle2, Play, MoreVertical } from "lucide-react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import type { CleaningTask, Room, HotelUser, CleaningTaskStatus, CleaningTaskType } from "@/lib/types/database"

type TaskWithRelations = CleaningTask & {
  room: Pick<Room, "room_number" | "floor"> | null
  assignee: Pick<HotelUser, "full_name"> | null
}

interface CleaningListProps {
  tasks: TaskWithRelations[]
  staff: Pick<HotelUser, "id" | "full_name" | "role">[]
  hotelId: string
}

const statusConfig: Record<CleaningTaskStatus, { label: string; className: string }> = {
  pending: { label: "Pendiente", className: "bg-warning/10 text-warning" },
  in_progress: { label: "En Progreso", className: "bg-primary/10 text-primary" },
  completed: { label: "Completada", className: "bg-success/10 text-success" },
}

const taskTypeLabels: Record<CleaningTaskType, string> = {
  checkout: "Check-out",
  daily: "Diaria",
  deep: "Profunda",
  turndown: "Turndown",
}

const priorityLabels: Record<number, { label: string; className: string }> = {
  3: { label: "Alta", className: "bg-destructive/10 text-destructive" },
  2: { label: "Normal", className: "bg-muted text-muted-foreground" },
  1: { label: "Baja", className: "bg-muted text-muted-foreground" },
}

export function CleaningList({ tasks, staff, hotelId }: CleaningListProps) {
  const router = useRouter()
  const [updatingTask, setUpdatingTask] = useState<string | null>(null)

  const pendingTasks = tasks.filter(t => t.status === "pending")
  const inProgressTasks = tasks.filter(t => t.status === "in_progress")
  const completedTasks = tasks.filter(t => t.status === "completed")

  const updateTaskStatus = async (task: TaskWithRelations, newStatus: CleaningTaskStatus) => {
    setUpdatingTask(task.id)
    const supabase = createClient()

    try {
      const updateData: Partial<CleaningTask> = {
        status: newStatus,
      }

      if (newStatus === "in_progress") {
        updateData.started_at = new Date().toISOString()
      }
      if (newStatus === "completed") {
        updateData.completed_at = new Date().toISOString()
        
        // Update room to available
        await supabase
          .from("rooms")
          .update({ status: "available" })
          .eq("id", task.room_id)
      }

      const { error } = await supabase
        .from("cleaning_tasks")
        .update(updateData)
        .eq("id", task.id)

      if (error) throw error

      toast.success(
        newStatus === "in_progress" ? "Tarea iniciada" :
        newStatus === "completed" ? "Tarea completada" :
        "Tarea actualizada"
      )
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al actualizar la tarea")
    } finally {
      setUpdatingTask(null)
    }
  }

  const assignTask = async (taskId: string, staffId: string) => {
    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("cleaning_tasks")
        .update({ assigned_to: staffId })
        .eq("id", taskId)

      if (error) throw error

      toast.success("Tarea asignada")
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al asignar la tarea")
    }
  }

  const TaskCard = ({ task }: { task: TaskWithRelations }) => {
    const status = statusConfig[task.status]
    const priority = priorityLabels[task.priority]
    const isUpdating = updatingTask === task.id

    return (
      <Card className={`overflow-hidden ${task.priority === 3 ? "border-destructive/50" : ""}`}>
        <CardContent className="p-0">
          <div className="flex items-stretch">
            {/* Room Number */}
            <div className="flex w-16 flex-shrink-0 flex-col items-center justify-center bg-accent/10 p-3">
              <span className="text-lg font-bold text-accent">
                {task.room?.room_number || "---"}
              </span>
              <span className="text-[10px] text-muted-foreground">
                P{task.room?.floor || "-"}
              </span>
            </div>

            {/* Details */}
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {taskTypeLabels[task.task_type]}
                  </Badge>
                  {task.priority === 3 && (
                    <Badge className={priority.className}>{priority.label}</Badge>
                  )}
                </div>
                <Badge className={status.className}>{status.label}</Badge>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {task.assignee ? (
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>{task.assignee.full_name}</span>
                  </div>
                ) : (
                  <Select onValueChange={(value) => assignTask(task.id, value)}>
                    <SelectTrigger className="h-6 w-auto gap-1 border-dashed px-2 text-xs">
                      <User className="h-3 w-3" />
                      <SelectValue placeholder="Asignar" />
                    </SelectTrigger>
                    <SelectContent>
                      {staff.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {task.scheduled_for && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {new Date(task.scheduled_for).toLocaleDateString("es-CO", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                )}
              </div>

              {task.notes && (
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {task.notes}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                {task.status === "pending" && (
                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={() => updateTaskStatus(task, "in_progress")}
                    disabled={isUpdating}
                  >
                    <Play className="mr-1 h-3 w-3" />
                    Iniciar
                  </Button>
                )}
                {task.status === "in_progress" && (
                  <Button 
                    size="sm"
                    onClick={() => updateTaskStatus(task, "completed")}
                    disabled={isUpdating}
                  >
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Completar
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
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Sparkles className="mb-3 h-12 w-12 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )

  return (
    <Tabs defaultValue="pending" className="w-full">
      <TabsList className="mb-4 grid w-full grid-cols-3">
        <TabsTrigger value="pending">
          Pendientes ({pendingTasks.length})
        </TabsTrigger>
        <TabsTrigger value="in_progress">
          En Progreso ({inProgressTasks.length})
        </TabsTrigger>
        <TabsTrigger value="completed">
          Completadas ({completedTasks.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pending" className="space-y-3">
        {pendingTasks.length === 0 ? (
          <EmptyState message="No hay tareas pendientes" />
        ) : (
          pendingTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </TabsContent>

      <TabsContent value="in_progress" className="space-y-3">
        {inProgressTasks.length === 0 ? (
          <EmptyState message="No hay tareas en progreso" />
        ) : (
          inProgressTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-3">
        {completedTasks.length === 0 ? (
          <EmptyState message="No hay tareas completadas" />
        ) : (
          completedTasks.slice(0, 20).map((task) => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </TabsContent>
    </Tabs>
  )
}
