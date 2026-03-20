"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { CreditCard, Smartphone, Banknote, Building2, MoreVertical, CheckCircle2, XCircle, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { createClient } from "@/lib/supabase/client"
import type { Payment, Reservation, Room, Guest, PaymentStatus, PaymentMethod } from "@/lib/types/database"

type PaymentWithRelations = Payment & {
  reservation: {
    id: string
    room: Pick<Room, "room_number"> | null
    guest: Pick<Guest, "full_name"> | null
  } | null
}

interface PaymentsListProps {
  payments: PaymentWithRelations[]
  hotelId: string
}

const statusConfig: Record<PaymentStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  pending: { label: "Pendiente", className: "bg-warning/10 text-warning", icon: Clock },
  completed: { label: "Completado", className: "bg-success/10 text-success", icon: CheckCircle2 },
  failed: { label: "Fallido", className: "bg-destructive/10 text-destructive", icon: XCircle },
  refunded: { label: "Reembolsado", className: "bg-muted text-muted-foreground", icon: XCircle },
}

const methodConfig: Record<PaymentMethod, { label: string; icon: typeof Smartphone }> = {
  nequi: { label: "Nequi", icon: Smartphone },
  card: { label: "Datafono", icon: CreditCard },
  cash: { label: "Efectivo", icon: Banknote },
  transfer: { label: "Transferencia", icon: Building2 },
}

export function PaymentsList({ payments, hotelId }: PaymentsListProps) {
  const router = useRouter()
  const [updatingPayment, setUpdatingPayment] = useState<string | null>(null)

  const pendingPayments = payments.filter(p => p.status === "pending")
  const completedPayments = payments.filter(p => p.status === "completed")
  const otherPayments = payments.filter(p => p.status === "failed" || p.status === "refunded")

  const updatePaymentStatus = async (paymentId: string, newStatus: PaymentStatus) => {
    setUpdatingPayment(paymentId)
    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("payments")
        .update({ status: newStatus })
        .eq("id", paymentId)

      if (error) throw error

      toast.success(
        newStatus === "completed" ? "Pago verificado" :
        newStatus === "failed" ? "Pago marcado como fallido" :
        "Pago actualizado"
      )
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("Error al actualizar el pago")
    } finally {
      setUpdatingPayment(null)
    }
  }

  const PaymentCard = ({ payment }: { payment: PaymentWithRelations }) => {
    const status = statusConfig[payment.status]
    const method = methodConfig[payment.method]
    const StatusIcon = status.icon
    const MethodIcon = method.icon
    const isUpdating = updatingPayment === payment.id

    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <MethodIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-foreground">
                    ${payment.amount.toLocaleString()}
                  </span>
                  <Badge className={status.className}>
                    <StatusIcon className="mr-1 h-3 w-3" />
                    {status.label}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Hab. {payment.reservation?.room?.room_number || "---"} - {payment.reservation?.guest?.full_name || "Sin nombre"}
                </p>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{method.label}</span>
                  <span>
                    {new Date(payment.created_at).toLocaleDateString("es-CO", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                {payment.reference && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Ref: {payment.reference}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {payment.status === "pending" && (
                <Button 
                  size="sm"
                  onClick={() => updatePaymentStatus(payment.id, "completed")}
                  disabled={isUpdating}
                >
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Verificar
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
                  {payment.status === "pending" && (
                    <>
                      <DropdownMenuItem onClick={() => updatePaymentStatus(payment.id, "completed")}>
                        Marcar como completado
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => updatePaymentStatus(payment.id, "failed")}
                      >
                        Marcar como fallido
                      </DropdownMenuItem>
                    </>
                  )}
                  {payment.status === "completed" && (
                    <DropdownMenuItem className="text-destructive">
                      Reembolsar
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <CreditCard className="mb-3 h-12 w-12 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )

  return (
    <Tabs defaultValue="pending" className="w-full">
      <TabsList className="mb-4 grid w-full grid-cols-3">
        <TabsTrigger value="pending">
          Pendientes ({pendingPayments.length})
        </TabsTrigger>
        <TabsTrigger value="completed">
          Completados ({completedPayments.length})
        </TabsTrigger>
        <TabsTrigger value="other">
          Otros ({otherPayments.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pending" className="space-y-3">
        {pendingPayments.length === 0 ? (
          <EmptyState message="No hay pagos pendientes" />
        ) : (
          pendingPayments.map((payment) => (
            <PaymentCard key={payment.id} payment={payment} />
          ))
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-3">
        {completedPayments.length === 0 ? (
          <EmptyState message="No hay pagos completados" />
        ) : (
          completedPayments.slice(0, 30).map((payment) => (
            <PaymentCard key={payment.id} payment={payment} />
          ))
        )}
      </TabsContent>

      <TabsContent value="other" className="space-y-3">
        {otherPayments.length === 0 ? (
          <EmptyState message="No hay otros pagos" />
        ) : (
          otherPayments.map((payment) => (
            <PaymentCard key={payment.id} payment={payment} />
          ))
        )}
      </TabsContent>
    </Tabs>
  )
}
