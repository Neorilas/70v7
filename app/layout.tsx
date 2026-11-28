import type { Metadata } from "next"
import { Cinzel, Crimson_Pro, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  weight: ["400", "700"],
})

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-crimson",
  weight: ["300", "400", "600"],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400"],
})

export const metadata: Metadata = {
  title: {
    default: "70v7 — Ropa Católica",
    template: "%s | 70v7",
  },
  description:
    "Hasta 70 veces 7. Ropa con mensaje católico y estética friki. Camisetas únicas que mezclan fe y cultura pop.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"),
  ...(!process.env.NEXT_PUBLIC_SITE_URL?.includes("70v7.es") && {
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
