import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, Info } from "lucide-react"

interface DashboardAlert {
  type: "warning" | "info"
  message: string
}

interface DashboardAlertsProps {
  alerts: DashboardAlert[]
}

export function DashboardAlerts({ alerts }: DashboardAlertsProps) {
  return (
    <div className="mb-6 space-y-2">
      {alerts.map((alert, index) => (
        <Alert
          key={index}
          variant={alert.type === "warning" ? "destructive" : "default"}
          className={
            alert.type === "warning"
              ? "border-warning/50 bg-warning/10 text-warning-foreground [&>svg]:text-warning"
              : "border-primary/50 bg-primary/10 [&>svg]:text-primary"
          }
        >
          {alert.type === "warning" ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <Info className="h-4 w-4" />
          )}
          <AlertDescription className={alert.type === "warning" ? "text-foreground" : ""}>
            {alert.message}
          </AlertDescription>
        </Alert>
      ))}
    </div>
  )
}
