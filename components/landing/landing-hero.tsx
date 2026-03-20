import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Smartphone, CheckCircle2 } from "lucide-react"

const highlights = [
  "Reservas en segundos",
  "Pagos con Nequi",
  "Control de aseo",
  "Multi-usuario",
]

export function LandingHero() {
  return (
    <section className="relative overflow-hidden py-16 md:py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 to-transparent" />
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="secondary" className="mb-6 px-4 py-1.5">
            <Smartphone className="mr-2 h-3.5 w-3.5" />
            Mobile-First para Hoteles
          </Badge>

          <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
            Gestiona tu hotel{" "}
            <span className="text-primary">desde el celular</span>
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-pretty text-lg text-muted-foreground md:text-xl">
            Sistema de gestion hotelera disenado para hoteles pequenos y medianos.
            Reservas, pagos con Nequi, control de aseo y mas. Activa tu operacion en minutos.
          </p>

          <div className="mb-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href="/auth/sign-up">
                Empezar Gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
              <Link href="#features">Ver Funcionalidades</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {highlights.map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-16 max-w-5xl">
          <div className="rounded-xl border bg-card p-2 shadow-2xl md:p-4">
            <div className="overflow-hidden rounded-lg border bg-background">
              <div className="flex items-center justify-between border-b bg-card px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10" />
                  <div>
                    <div className="text-sm font-medium">Hotel Paraiso</div>
                    <div className="text-xs text-muted-foreground">Hoy, 15 Marzo</div>
                  </div>
                </div>
                <div className="h-8 w-8 rounded-full bg-muted" />
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-2xl font-bold text-primary">12/20</div>
                  <div className="text-xs text-muted-foreground">Ocupadas</div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-2xl font-bold text-green-600">8</div>
                  <div className="text-xs text-muted-foreground">Disponibles</div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-2xl font-bold text-amber-500">3</div>
                  <div className="text-xs text-muted-foreground">Pendientes</div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-2xl font-bold text-foreground">5</div>
                  <div className="text-xs text-muted-foreground">Tareas Aseo</div>
                </div>
              </div>

              <div className="space-y-3 p-4 pt-0">
                <div className="rounded-lg border bg-card p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                        101
                      </div>
                      <div>
                        <div className="text-sm font-medium">Juan Perez</div>
                        <div className="text-xs text-muted-foreground">Check-in hoy, 2:00 PM</div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-amber-500/10 text-amber-600">Pendiente</Badge>
                  </div>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 text-sm font-bold text-green-600">
                        205
                      </div>
                      <div>
                        <div className="text-sm font-medium">Maria Garcia</div>
                        <div className="text-xs text-muted-foreground">Check-out manana</div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-green-500/10 text-green-600">Activa</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
