import Link from "next/link"
import Image from "next/image"

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <Image
              src="/images/logo.png"
              alt="70V7 — Ropa católica"
              width={120}
              height={56}
              className="h-10 w-auto mb-3"
            />
            <p className="text-sm text-muted leading-relaxed">
              Hasta 70 veces 7. Ropa con mensaje católico y estética friki.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-cinzel text-xs tracking-widest uppercase text-cream mb-4">Tienda</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/tienda" className="text-sm text-muted hover:text-gold transition-colors">
                Catálogo
              </Link>
              <Link href="/colecciones" className="text-sm text-muted hover:text-gold transition-colors">
                Colecciones
              </Link>
              <Link href="/tallajes" className="text-sm text-muted hover:text-gold transition-colors">
                Guía de tallas
              </Link>
              <Link href="/blog" className="text-sm text-muted hover:text-gold transition-colors">
                Blog
              </Link>
            </nav>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-cinzel text-xs tracking-widest uppercase text-cream mb-4">Info</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/cuenta" className="text-sm text-muted hover:text-gold transition-colors">
                Mi cuenta
              </Link>
              <a
                href="https://wa.me/34600000000"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted hover:text-gold transition-colors"
              >
                WhatsApp
              </a>
            </nav>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted">
            &copy; {new Date().getFullYear()} 70v7. Todos los derechos reservados.
          </p>
          <p className="text-xs text-muted/60 font-cinzel tracking-wider">
            Mateo 18:22
          </p>
        </div>
      </div>
    </footer>
  )
}
