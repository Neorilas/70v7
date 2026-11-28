import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h1 className="font-cinzel text-6xl font-bold text-gold mb-4">404</h1>
        <p className="text-lg text-cream/70 mb-8">
          La página que buscas no existe o ha sido movida.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-block border-2 border-gold text-gold px-8 py-3 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition-all duration-300"
          >
            Inicio
          </Link>
          <Link
            href="/tienda"
            className="inline-block border border-border text-cream/60 px-8 py-3 font-cinzel text-sm tracking-widest uppercase hover:border-gold/30 hover:text-gold transition-all duration-300"
          >
            Tienda
          </Link>
        </div>
      </div>
    </div>
  )
}
