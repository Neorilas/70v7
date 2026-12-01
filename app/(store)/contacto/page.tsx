import type { Metadata } from "next"
import { connection } from "next/server"
import { prisma } from "@/lib/db"
import { JsonLd, organizationJsonLd } from "@/components/seo/JsonLd"
import { ContactForm } from "./ContactForm"

export const dynamic = "force-dynamic"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contacta con 70v7: formulario o WhatsApp. Estamos encantados de ayudarte con tu pedido o cualquier duda.",
  alternates: { canonical: `${BASE}/contacto` },
  openGraph: {
    title: "Contacto | 70v7",
    description: "Escríbenos por formulario o WhatsApp.",
    url: `${BASE}/contacto`,
  },
}

async function getContactSettings() {
  await connection()
  const settings = await prisma.storeSetting.findMany({
    where: { keyName: { in: ["whatsapp_number", "contact_email"] } },
  })
  const map = Object.fromEntries(settings.map((s) => [s.keyName, s.value]))
  const raw = map.whatsapp_number ?? ""
  return {
    whatsapp: raw.replace(/[^0-9+]/g, "").replace(/^\+/, "") || "34600000000",
    email: map.contact_email ?? "",
  }
}

function contactPointJsonLd(whatsapp: string) {
  return {
    ...organizationJsonLd(),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: `+${whatsapp}`,
      availableLanguage: "Spanish",
    },
  }
}

export default async function ContactoPage() {
  const { whatsapp, email } = await getContactSettings()

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <JsonLd data={contactPointJsonLd(whatsapp)} />

      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Contacto
      </h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream mb-4">
            Escríbenos
          </h2>
          <div className="bg-surface border border-border p-6">
            <ContactForm email={email} />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream mb-4">
              Otras formas de contacto
            </h2>

            <div className="space-y-4">
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-surface border border-border p-4 hover:border-gold/50 transition-colors"
              >
                <span className="text-2xl" role="img" aria-label="WhatsApp">
                  💬
                </span>
                <div>
                  <p className="text-sm font-bold text-cream">WhatsApp</p>
                  <p className="text-xs text-muted">Respuesta rápida</p>
                </div>
              </a>

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 bg-surface border border-border p-4 hover:border-gold/50 transition-colors"
                >
                  <span className="text-2xl" role="img" aria-label="Email">
                    ✉️
                  </span>
                  <div>
                    <p className="text-sm font-bold text-cream">Email</p>
                    <p className="text-xs text-muted">{email}</p>
                  </div>
                </a>
              )}

            </div>
          </div>

          <div className="bg-surface border border-border p-6">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-2">
              Horario de atención
            </h3>
            <p className="text-sm text-cream/70">
              Lunes a viernes de 10:00 a 18:00.<br />
              Respondemos lo antes posible, normalmente en menos de 24 horas.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
