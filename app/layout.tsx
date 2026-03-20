import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: 'HotelOps - Gestiona tu hotel desde el celular',
  description: 'Sistema de gestión hotelera mobile-first. Reservas, pagos con Nequi, control de aseo y más. Activa tu operación en minutos.',
  keywords: ['hotel', 'gestión hotelera', 'reservas', 'Nequi', 'Colombia', 'SaaS'],
  authors: [{ name: 'HotelOps' }],
  openGraph: {
    title: 'HotelOps - Gestiona tu hotel desde el celular',
    description: 'Sistema de gestión hotelera mobile-first para hoteles pequeños y medianos.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0d9488',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        {children}
        <Toaster position="top-center" richColors />
        <Analytics />
      </body>
    </html>
  )
}
