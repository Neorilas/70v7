import type { Metadata } from "next"
import { Cinzel, Crimson_Pro, JetBrains_Mono } from "next/font/google"
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics"
import "./globals.css"

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  weight: ["400", "700"],
  display: "swap",
})

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-crimson",
  weight: ["300", "400", "600"],
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400"],
  display: "swap",
})

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: {
    default: "70v7 — Ropa Católica con Estética Friki",
    template: "%s | 70v7",
  },
  description:
    "Hasta 70 veces 7. Ropa con mensaje católico y estética friki. Camisetas únicas que mezclan fe y cultura pop. Envío gratis a partir de 60 € en Península.",
  metadataBase: new URL(BASE),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "70v7",
    title: "70v7 — Ropa Católica con Estética Friki",
    description: "Camisetas católicas únicas que mezclan fe y cultura pop. Envío gratis a partir de 60 € en Península.",
    images: [{ url: "/images/logo.png", width: 512, height: 512, alt: "70v7 Logo" }],
  },
  twitter: {
    card: "summary",
    title: "70v7 — Ropa Católica con Estética Friki",
    description: "Camisetas católicas únicas que mezclan fe y cultura pop.",
    images: ["/images/logo.png"],
  },
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  manifest: "/manifest.json",
  ...(!BASE.includes("70v7.es") && {
    robots: { index: false, follow: false },
  }),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      className={`${cinzel.variable} ${crimsonPro.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  )
}
