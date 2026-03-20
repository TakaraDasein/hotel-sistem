import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"

const plans = [
  {
    name: "Basico",
    price: "49.000",
    description: "Ideal para hoteles pequenos que estan comenzando",
    features: [
      "Hasta 15 habitaciones",
      "2 usuarios",
      "Gestion de reservas",
      "Control de aseo basico",
      "Soporte por email",
    ],
    cta: "Empezar Gratis",
    popular: false,
  },
  {
    name: "Pro",
    price: "99.000",
    description: "Para hoteles que buscan crecer y optimizar",
    features: [
      "Hasta 50 habitaciones",
      "Usuarios ilimitados",
      "Pagos con Nequi integrado",
      "Reportes avanzados",
      "Control de aseo completo",
      "Soporte prioritario WhatsApp",
      "Calendario de ocupacion",
    ],
    cta: "Elegir Pro",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Personalizado",
    description: "Soluciones a medida para cadenas hoteleras",
    features: [
      "Habitaciones ilimitadas",
      "Multi-propiedad",
      "Integraciones personalizadas",
      "API de acceso",
      "Onboarding dedicado",
      "Soporte 24/7",
      "SLA garantizado",
    ],
    cta: "Contactar Ventas",
    popular: false,
  },
]

export function LandingPricing() {
  return (
    <section id="pricing" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="mb-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Precios simples y transparentes
          </h2>
          <p className="text-pretty text-lg text-muted-foreground">
            Sin costos ocultos. Paga solo por lo que necesitas. Cancela cuando quieras.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card 
              key={plan.name} 
              className={`relative flex flex-col ${
                plan.popular 
                  ? "border-primary shadow-lg shadow-primary/10" 
                  : "border-border/50"
              }`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 px-3">
                  Mas Popular
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="mb-6">
                  {plan.price === "Personalizado" ? (
                    <span className="text-3xl font-bold">{plan.price}</span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">/mes</span>
                    </>
                  )}
                </div>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={plan.popular ? "default" : "outline"}
                  asChild
                >
                  <Link href="/auth/sign-up">{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Todos los planes incluyen 14 dias de prueba gratis. No se requiere tarjeta de credito.
        </p>
      </div>
    </section>
  )
}
