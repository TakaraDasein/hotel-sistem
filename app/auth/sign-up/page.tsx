"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Hotel, Loader2, ArrowLeft, ArrowRight, Check, Building2, User, Settings, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { createClient } from "@/lib/supabase/client"

const signUpSchema = z.object({
  // Step 1: Hotel Info
  hotelName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  city: z.string().min(2, "Selecciona una ciudad"),
  roomCount: z.string().min(1, "Indica el numero de habitaciones"),
  
  // Step 2: Contact
  fullName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  phone: z.string().min(10, "Ingresa un numero valido"),
  email: z.string().email("Ingresa un email valido"),
  password: z.string().min(6, "La contrasena debe tener al menos 6 caracteres"),
  
  // Step 3: Settings
  checkInTime: z.string(),
  checkOutTime: z.string(),
  
  // Step 4: Plan
  plan: z.enum(["basic", "pro"]),
})

type SignUpForm = z.infer<typeof signUpSchema>

const cities = [
  "Bogota", "Medellin", "Cali", "Barranquilla", "Cartagena", 
  "Bucaramanga", "Pereira", "Santa Marta", "Manizales", "Otro"
]

const steps = [
  { id: 1, title: "Hotel", icon: Building2 },
  { id: 2, title: "Contacto", icon: User },
  { id: 3, title: "Config", icon: Settings },
  { id: 4, title: "Plan", icon: CreditCard },
]

export default function SignUpPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      checkInTime: "14:00",
      checkOutTime: "12:00",
      plan: "pro",
    },
  })

  const watchedPlan = watch("plan")

  const validateStep = async () => {
    let fieldsToValidate: (keyof SignUpForm)[] = []
    
    switch (currentStep) {
      case 1:
        fieldsToValidate = ["hotelName", "city", "roomCount"]
        break
      case 2:
        fieldsToValidate = ["fullName", "phone", "email", "password"]
        break
      case 3:
        fieldsToValidate = ["checkInTime", "checkOutTime"]
        break
      case 4:
        fieldsToValidate = ["plan"]
        break
    }

    const isValid = await trigger(fieldsToValidate)
    return isValid
  }

  const nextStep = async () => {
    const isValid = await validateStep()
    if (isValid && currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  async function onSubmit(data: SignUpForm) {
    setIsLoading(true)

    try {
      const supabase = createClient()
      
      // 1. Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
            `${window.location.origin}/dashboard`,
          data: {
            full_name: data.fullName,
            phone: data.phone,
          },
        },
      })

      if (authError) {
        toast.error(authError.message)
        return
      }

      if (!authData.user) {
        toast.error("Error al crear la cuenta")
        return
      }

      // 2. Create hotel
      const { data: hotelData, error: hotelError } = await supabase
        .from("hotels")
        .insert({
          name: data.hotelName,
          city: data.city,
          plan: data.plan,
          settings: {
            check_in_time: data.checkInTime,
            check_out_time: data.checkOutTime,
          },
        })
        .select()
        .single()

      if (hotelError) {
        toast.error("Error al crear el hotel: " + hotelError.message)
        return
      }

      // 3. Create hotel user (admin)
      const { error: userError } = await supabase
        .from("hotel_users")
        .insert({
          hotel_id: hotelData.id,
          user_id: authData.user.id,
          role: "admin",
          full_name: data.fullName,
          phone: data.phone,
        })

      if (userError) {
        toast.error("Error al configurar usuario: " + userError.message)
        return
      }

      // 4. Create default room type
      const { data: roomTypeData, error: roomTypeError } = await supabase
        .from("room_types")
        .insert({
          hotel_id: hotelData.id,
          name: "Estandar",
          base_price: 100000,
          max_guests: 2,
        })
        .select()
        .single()

      if (roomTypeError) {
        toast.error("Error al crear tipo de habitacion")
        return
      }

      // 5. Create rooms based on room count
      const roomCount = parseInt(data.roomCount) || 10
      const rooms = Array.from({ length: Math.min(roomCount, 50) }, (_, i) => ({
        hotel_id: hotelData.id,
        room_type_id: roomTypeData.id,
        room_number: `${Math.floor(i / 10) + 1}${String((i % 10) + 1).padStart(2, "0")}`,
        floor: Math.floor(i / 10) + 1,
        status: "available" as const,
      }))

      const { error: roomsError } = await supabase
        .from("rooms")
        .insert(rooms)

      if (roomsError) {
        toast.error("Error al crear habitaciones")
        return
      }

      toast.success("Cuenta creada exitosamente. Revisa tu email para confirmar.")
      router.push("/auth/sign-up-success")
    } catch {
      toast.error("Ocurrio un error. Intenta de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Hotel className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">HotelOps</span>
          </Link>
          <Link href="/auth/login" className="text-sm text-muted-foreground hover:text-foreground">
            Ya tienes cuenta? Inicia sesion
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="w-full max-w-lg">
          {/* Progress */}
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                        currentStep > step.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : currentStep === step.id
                          ? "border-primary text-primary"
                          : "border-muted text-muted-foreground"
                      }`}
                    >
                      {currentStep > step.id ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <step.icon className="h-5 w-5" />
                      )}
                    </div>
                    <span className={`mt-2 text-xs ${
                      currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`mx-2 h-0.5 w-8 sm:w-16 ${
                        currentStep > step.id ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <Progress value={(currentStep / 4) * 100} className="h-2" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && "Informacion del Hotel"}
                {currentStep === 2 && "Datos de Contacto"}
                {currentStep === 3 && "Configuracion"}
                {currentStep === 4 && "Selecciona tu Plan"}
              </CardTitle>
              <CardDescription>
                {currentStep === 1 && "Cuentanos sobre tu hotel para personalizar tu experiencia"}
                {currentStep === 2 && "Necesitamos tus datos para crear tu cuenta"}
                {currentStep === 3 && "Configura los horarios de tu hotel"}
                {currentStep === 4 && "Elige el plan que mejor se adapte a tus necesidades"}
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <CardContent>
                {/* Step 1: Hotel Info */}
                {currentStep === 1 && (
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="hotelName">Nombre del Hotel</FieldLabel>
                      <Input
                        id="hotelName"
                        placeholder="Hotel Paraiso"
                        {...register("hotelName")}
                      />
                      {errors.hotelName && (
                        <FieldError>{errors.hotelName.message}</FieldError>
                      )}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="city">Ciudad</FieldLabel>
                      <Select
                        onValueChange={(value) => setValue("city", value)}
                        defaultValue={watch("city")}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una ciudad" />
                        </SelectTrigger>
                        <SelectContent>
                          {cities.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.city && (
                        <FieldError>{errors.city.message}</FieldError>
                      )}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="roomCount">Numero de Habitaciones</FieldLabel>
                      <Select
                        onValueChange={(value) => setValue("roomCount", value)}
                        defaultValue={watch("roomCount")}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un rango" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">1-5 habitaciones</SelectItem>
                          <SelectItem value="10">6-10 habitaciones</SelectItem>
                          <SelectItem value="15">11-15 habitaciones</SelectItem>
                          <SelectItem value="25">16-25 habitaciones</SelectItem>
                          <SelectItem value="40">26-40 habitaciones</SelectItem>
                          <SelectItem value="50">40+ habitaciones</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.roomCount && (
                        <FieldError>{errors.roomCount.message}</FieldError>
                      )}
                    </Field>
                  </FieldGroup>
                )}

                {/* Step 2: Contact */}
                {currentStep === 2 && (
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="fullName">Nombre Completo</FieldLabel>
                      <Input
                        id="fullName"
                        placeholder="Juan Perez"
                        {...register("fullName")}
                      />
                      {errors.fullName && (
                        <FieldError>{errors.fullName.message}</FieldError>
                      )}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="phone">WhatsApp / Celular</FieldLabel>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="300 123 4567"
                        {...register("phone")}
                      />
                      {errors.phone && (
                        <FieldError>{errors.phone.message}</FieldError>
                      )}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="email">Email</FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        placeholder="tu@email.com"
                        {...register("email")}
                      />
                      {errors.email && (
                        <FieldError>{errors.email.message}</FieldError>
                      )}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="password">Contrasena</FieldLabel>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        {...register("password")}
                      />
                      {errors.password && (
                        <FieldError>{errors.password.message}</FieldError>
                      )}
                    </Field>
                  </FieldGroup>
                )}

                {/* Step 3: Settings */}
                {currentStep === 3 && (
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="checkInTime">Hora de Check-in</FieldLabel>
                      <Select
                        onValueChange={(value) => setValue("checkInTime", value)}
                        defaultValue={watch("checkInTime")}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="12:00">12:00 PM</SelectItem>
                          <SelectItem value="13:00">1:00 PM</SelectItem>
                          <SelectItem value="14:00">2:00 PM</SelectItem>
                          <SelectItem value="15:00">3:00 PM</SelectItem>
                          <SelectItem value="16:00">4:00 PM</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="checkOutTime">Hora de Check-out</FieldLabel>
                      <Select
                        onValueChange={(value) => setValue("checkOutTime", value)}
                        defaultValue={watch("checkOutTime")}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10:00">10:00 AM</SelectItem>
                          <SelectItem value="11:00">11:00 AM</SelectItem>
                          <SelectItem value="12:00">12:00 PM</SelectItem>
                          <SelectItem value="13:00">1:00 PM</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </FieldGroup>
                )}

                {/* Step 4: Plan */}
                {currentStep === 4 && (
                  <RadioGroup
                    value={watchedPlan}
                    onValueChange={(value) => setValue("plan", value as "basic" | "pro")}
                    className="grid gap-4"
                  >
                    <Label
                      htmlFor="basic"
                      className={`flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-colors ${
                        watchedPlan === "basic" ? "border-primary bg-primary/5" : "border-border"
                      }`}
                    >
                      <RadioGroupItem value="basic" id="basic" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Plan Basico</span>
                          <span className="text-lg font-bold">$49.000/mes</span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Hasta 15 habitaciones, 2 usuarios, gestion de reservas
                        </p>
                      </div>
                    </Label>
                    <Label
                      htmlFor="pro"
                      className={`flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-colors ${
                        watchedPlan === "pro" ? "border-primary bg-primary/5" : "border-border"
                      }`}
                    >
                      <RadioGroupItem value="pro" id="pro" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Plan Pro</span>
                            <span className="rounded bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                              Recomendado
                            </span>
                          </div>
                          <span className="text-lg font-bold">$99.000/mes</span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Hasta 50 habitaciones, usuarios ilimitados, pagos con Nequi, reportes
                        </p>
                      </div>
                    </Label>
                  </RadioGroup>
                )}
              </CardContent>

              {/* Navigation */}
              <div className="flex items-center justify-between border-t p-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Atras
                </Button>
                {currentStep < 4 ? (
                  <Button type="button" onClick={nextStep}>
                    Siguiente
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Crear Mi Hotel
                  </Button>
                )}
              </div>
            </form>
          </Card>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Al crear tu cuenta, aceptas nuestros{" "}
            <Link href="#" className="underline hover:text-foreground">
              Terminos de Servicio
            </Link>{" "}
            y{" "}
            <Link href="#" className="underline hover:text-foreground">
              Politica de Privacidad
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
