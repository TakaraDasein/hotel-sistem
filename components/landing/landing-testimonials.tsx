import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Carlos Mendoza",
    role: "Hotel Los Alpes, Bogota",
    content: "Antes llevaba todo en un cuaderno. Ahora mis empleados pueden ver las reservas desde su celular y ya no hay confusiones. Increible.",
    rating: 5,
  },
  {
    name: "Patricia Restrepo",
    role: "Hostal El Descanso, Medellin",
    content: "Lo mejor es el control de aseo. Antes tenia que llamar a cada mucama, ahora todo queda registrado y se quien hizo que.",
    rating: 5,
  },
  {
    name: "Roberto Jimenez",
    role: "Hotel Palma Real, Cartagena",
    content: "Los pagos con Nequi cambiaron todo. Ya no tengo que estar verificando manualmente cada transferencia. Me ahorro horas al dia.",
    rating: 5,
  },
]

export function LandingTestimonials() {
  return (
    <section id="testimonials" className="bg-secondary/30 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="mb-4 text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Hoteleros que ya confian en HotelOps
          </h2>
          <p className="text-pretty text-lg text-muted-foreground">
            Mas de 150 hoteles en Colombia ya gestionan su operacion con nosotros.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="border-border/50 bg-card">
              <CardContent className="pt-6">
                <div className="mb-4 flex gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="mb-6 text-pretty text-muted-foreground">
                  &ldquo;{testimonial.content}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {testimonial.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-sm font-medium">{testimonial.name}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
