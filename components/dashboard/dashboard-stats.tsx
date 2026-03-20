import { Card, CardContent } from "@/components/ui/card"
import { BedDouble, CheckCircle2, Sparkles, AlertCircle } from "lucide-react"
import type { DashboardSummary } from "@/lib/types/database"

interface DashboardStatsProps {
  stats: DashboardSummary
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const statCards = [
    {
      label: "Ocupadas",
      value: `${stats.occupiedRooms}/${stats.totalRooms}`,
      icon: BedDouble,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Disponibles",
      value: stats.availableRooms,
      icon: CheckCircle2,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Pendientes",
      value: stats.todayCheckIns + stats.pendingPayments,
      icon: AlertCircle,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "Tareas Aseo",
      value: stats.pendingTasks,
      icon: Sparkles,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
  ]

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
      {statCards.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="flex items-center gap-3 p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
