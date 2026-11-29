import type { Metadata } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Política de cookies de 70v7. Qué cookies usamos y cómo gestionarlas.",
  alternates: { canonical: `${BASE}/cookies` },
  robots: { index: false, follow: true },
}

export default function CookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Política de cookies
      </h1>

      <div className="space-y-6 text-sm text-cream/80 leading-relaxed">
        <p>
          En cumplimiento de la Ley 34/2002 (LSSI-CE) y del Reglamento (UE)
          2016/679 (RGPD), te informamos sobre el uso de cookies en este sitio
          web.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          ¿Qué son las cookies?
        </h2>
        <p>
          Las cookies son pequeños archivos de texto que se almacenan en tu
          dispositivo cuando visitas un sitio web. Sirven para recordar tus
          preferencias y mejorar tu experiencia de navegación.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Cookies que utilizamos
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 font-cinzel text-xs tracking-widest text-gold">Cookie</th>
                <th className="text-left py-3 font-cinzel text-xs tracking-widest text-gold">Tipo</th>
                <th className="text-left py-3 font-cinzel text-xs tracking-widest text-gold">Finalidad</th>
                <th className="text-left py-3 font-cinzel text-xs tracking-widest text-gold">Duración</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border/50">
                <td className="py-3 font-mono text-cream/70">authjs.session-token</td>
                <td className="py-3">Técnica</td>
                <td className="py-3">Sesión de usuario (login)</td>
                <td className="py-3">Sesión</td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="py-3 font-mono text-cream/70">authjs.csrf-token</td>
                <td className="py-3">Técnica</td>
                <td className="py-3">Protección contra CSRF</td>
                <td className="py-3">Sesión</td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="py-3 font-mono text-cream/70">authjs.callback-url</td>
                <td className="py-3">Técnica</td>
                <td className="py-3">Redirección tras login</td>
                <td className="py-3">Sesión</td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="py-3 font-mono text-cream/70">70v7-cookie-consent</td>
                <td className="py-3">Técnica</td>
                <td className="py-3">Recordar tu preferencia de cookies</td>
                <td className="py-3">1 año</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Almacenamiento local (localStorage)
        </h2>
        <p>
          Además de cookies, utilizamos localStorage para almacenar:
        </p>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">70v7-cart:</strong> productos en tu carrito de compra.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span><strong className="text-cream">70v7-wishlist:</strong> tu lista de favoritos.</span>
          </li>
        </ul>
        <p>
          Estos datos se almacenan exclusivamente en tu navegador y no se envían a
          ningún servidor.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          ¿Cómo gestionar las cookies?
        </h2>
        <p>
          Puedes configurar tu navegador para bloquear o eliminar cookies. Ten en
          cuenta que si desactivas las cookies técnicas, algunas funcionalidades
          del sitio (como el login o el carrito) pueden no funcionar correctamente.
        </p>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>
              <strong className="text-cream">Chrome:</strong> Configuración → Privacidad y seguridad → Cookies
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>
              <strong className="text-cream">Firefox:</strong> Configuración → Privacidad y seguridad → Cookies
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>
              <strong className="text-cream">Safari:</strong> Preferencias → Privacidad → Cookies
            </span>
          </li>
        </ul>

        <p className="text-xs text-muted pt-4">
          Última actualización: noviembre 2026
        </p>
      </div>
    </div>
  )
}
