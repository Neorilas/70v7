import type { Metadata } from "next"
import { connection } from "next/server"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Envíos",
  description:
    "Información de envío en 70v7: coste, plazos y zonas de entrega. Envío gratis a Península y Baleares a partir de 60 €.",
  alternates: { canonical: `${BASE}/envios` },
  openGraph: {
    title: "Envíos | 70v7",
    description: "Envío a Península y Baleares. Gratis a partir de 60 €. Plazo: 3-5 días laborables.",
    url: `${BASE}/envios`,
  },
}

async function getShippingSettings() {
  await connection()
  const settings = await prisma.storeSetting.findMany({
    where: { keyName: { in: ["shipping_price", "free_shipping_threshold"] } },
  })
  const map = Object.fromEntries(settings.map((s) => [s.keyName, s.value]))
  return {
    shippingPrice: parseFloat(map.shipping_price || "4.99"),
    freeThreshold: parseFloat(map.free_shipping_threshold || "60"),
  }
}

export default async function EnviosPage() {
  const { shippingPrice, freeThreshold } = await getShippingSettings()

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Envíos
      </h1>

      <div className="space-y-6 text-sm text-cream/80 leading-relaxed">
        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream">
          Zonas de entrega
        </h2>
        <p>
          Realizamos envíos a <strong className="text-cream">Península y Baleares</strong>.
          Por el momento no enviamos a Canarias, Ceuta ni Melilla.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Coste de envío
        </h2>
        <div className="bg-surface border border-border p-6">
          <ul className="space-y-3">
            <li className="flex gap-2">
              <span className="text-gold shrink-0">&bull;</span>
              <span>
                Envío estándar: <strong className="text-cream">{shippingPrice.toFixed(2)}&nbsp;€</strong>
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold shrink-0">&bull;</span>
              <span>
                <strong className="text-gold">Envío gratis</strong> en pedidos a partir de{" "}
                <strong className="text-cream">{freeThreshold.toFixed(0)}&nbsp;€</strong>
              </span>
            </li>
          </ul>
        </div>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Plazos de entrega
        </h2>
        <p>
          Los pedidos se preparan en <strong className="text-cream">24-48 horas</strong> laborables
          desde la confirmación del pago. Una vez enviado, el plazo estimado de
          entrega es de <strong className="text-cream">3-5 días laborables</strong>.
        </p>
        <p>
          Recibirás un email con el número de seguimiento cuando tu pedido salga
          de nuestro almacén.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Información adicional
        </h2>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Los plazos pueden variar en periodos de alta demanda (Navidad, Black Friday, etc.).</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>El envío se calcula automáticamente en el checkout según tu código postal.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>
              Si necesitas más información, no dudes en{" "}
              <a href="/contacto" className="text-gold hover:underline">contactarnos</a>.
            </span>
          </li>
        </ul>
      </div>
    </div>
  )
}
