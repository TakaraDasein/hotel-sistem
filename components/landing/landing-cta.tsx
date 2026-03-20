import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function LandingCTA() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-12 text-center md:px-12 md:py-16">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -left-20 -top-20 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
          </div>

          <h2 className="mb-4 text-balance text-3xl font-bold tracking-tight text-primary-foreground md:text-4xl">
            Activa tu hotel hoy
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-pretty text-lg text-primary-foreground/80">
            Unete a mas de 150 hoteles que ya optimizaron su operacion con HotelOps. 
            Configura tu cuenta en menos de 5 minutos.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button 
              size="lg" 
              variant="secondary" 
              className="w-full sm:w-auto"
              asChild
            >
              <Link href="/auth/sign-up">
                Empezar Gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="w-full border-primary-foreground/20 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 sm:w-auto"
              asChild
            >
              <Link href="#pricing">Ver Precios</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
