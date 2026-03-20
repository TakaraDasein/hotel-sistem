import Link from "next/link"
import { Hotel, Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <Hotel className="h-6 w-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-bold">HotelOps</span>
      </Link>

      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Revisa tu Email</CardTitle>
          <CardDescription>
            Te hemos enviado un enlace de confirmacion
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Hemos enviado un email de confirmacion a tu direccion de correo. 
            Haz clic en el enlace para activar tu cuenta y comenzar a gestionar tu hotel.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" asChild>
            <Link href="/auth/login">
              Ir a Iniciar Sesion
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <p className="text-xs text-muted-foreground">
            No recibiste el email?{" "}
            <button className="font-medium text-primary hover:underline">
              Reenviar
            </button>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
