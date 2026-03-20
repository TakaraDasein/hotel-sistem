import { Card, CardContent } from "@/components/ui/card"
import { DollarSign, Clock, TrendingUp } from "lucide-react"

interface PaymentsStatsProps {
  totalPayments: number
  pendingCount: number
  todayPayments: number
}

export function PaymentsStats({ totalPayments, pendingCount, todayPayments }: PaymentsStatsProps) {
  const stats = [
    {
      label: "Total Recaudado",
      value: `$${totalPayments.toLocaleString()}`,
      icon: DollarSign,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Hoy",
      value: `$${todayPayments.toLocaleString()}`,
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Pendientes",
      value: pendingCount,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ]

  return (
    <div className="mb-6 grid grid-cols-3 gap-3">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="flex flex-col items-center p-3 text-center">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
