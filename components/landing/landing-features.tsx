import { CalendarDays, CreditCard, ClipboardCheck, Users, BarChart3, Bell, Smartphone, Zap } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const features = [
  {
    icon: CalendarDays,
    title: "Gestion de Reservas",
    description: "Crea, edita y gestiona reservas en segundos. Calendario visual con vista diaria, semanal y mensual.",
  },
  {
    icon: CreditCard,
    title: "Pagos Integrados",
    description: "Acepta pagos con Nequi, datafono y efectivo. Conciliacion automatica y historial completo.",
  },
  {
    icon: ClipboardCheck,
    title: "Control de Aseo",
    description: "Asigna tareas de limpieza, rastrea el estado en tiempo real y optimiza la coordinacion del equipo.",
  },
  {
    icon: Users,
    title: "Multi-Usuario",
    description: "Roles diferenciados para administradores, recepcion y personal de aseo con permisos especificos.",
  },
  {
    icon: BarChart3,
    title: "Reportes y Metricas",
    description: "Visualiza ocupacion, ingresos y rendimiento del equipo con dashboards intuitivos.",
  },
  {
    icon: Bell,
    title: "Alertas Inteligentes",
    description: "Notificaciones de check-ins, pagos pendientes y tareas de limpieza en tiempo real.",
  },
  {
    icon: Smartphone,
    title: "100% Mobile",
    description: "Disenado para funcionar perfectamente en tu celular. Gestiona desde cualquier lugar.",
  },
  {
    icon: Zap,
    title: "Rapido y Sencillo",
    description: "Interfaz intuitiva que no requiere capacitacion. Tu equipo lo usara desde el primer dia.",
  },
]

export function LandingFeatures() {
  return (
    <section id="features" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="mb-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Todo lo que necesitas para operar tu hotel
          </h2>
          <p className="text-pretty text-lg text-muted-foreground">
            Herramientas disenadas especificamente para la realidad de hoteles pequenos y medianos en Colombia.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="group relative overflow-hidden border-border/50 transition-all hover:border-primary/50 hover:shadow-lg">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
