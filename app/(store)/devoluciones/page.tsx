import type { Metadata } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Devoluciones",
  description:
    "Política de devoluciones de 70v7. Derecho de desistimiento de 14 días naturales. Te explicamos el proceso paso a paso.",
  alternates: { canonical: `${BASE}/devoluciones` },
  openGraph: {
    title: "Devoluciones | 70v7",
    description: "14 días para devolver tu pedido. Sin complicaciones.",
    url: `${BASE}/devoluciones`,
  },
}

export default function DevolucionesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Devoluciones
      </h1>

      <div className="space-y-6 text-sm text-cream/80 leading-relaxed">
        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream">
          Derecho de desistimiento
        </h2>
        <p>
          De acuerdo con la legislación española vigente, dispones de un plazo de{" "}
          <strong className="text-cream">14 días naturales</strong> desde la recepción del
          producto para ejercer tu derecho de desistimiento sin necesidad de
          justificación.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Condiciones
        </h2>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>El producto debe estar sin usar, con sus etiquetas originales y en su embalaje original.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>No se aceptan devoluciones de productos personalizados o a medida.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Los gastos de envío de la devolución corren a cargo del comprador.</span>
          </li>
        </ul>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Proceso de devolución
        </h2>
        <ol className="space-y-3">
          <li className="flex gap-3">
            <span className="font-cinzel text-gold font-bold shrink-0">1.</span>
            <span>
              Escríbenos a través de nuestro{" "}
              <a href="/contacto" className="text-gold hover:underline">formulario de contacto</a>{" "}
              o por WhatsApp indicando tu número de pedido y el motivo de la devolución.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-cinzel text-gold font-bold shrink-0">2.</span>
            <span>Te confirmaremos la devolución y te indicaremos la dirección de envío.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-cinzel text-gold font-bold shrink-0">3.</span>
            <span>Envía el producto en un plazo máximo de 14 días desde tu solicitud.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-cinzel text-gold font-bold shrink-0">4.</span>
            <span>
              Una vez recibido y verificado el estado del producto, procederemos al reembolso
              en un plazo de <strong className="text-cream">14 días</strong> por el mismo método de
              pago utilizado en la compra.
            </span>
          </li>
        </ol>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Productos defectuosos
        </h2>
        <p>
          Si recibes un producto defectuoso o en mal estado, contacta con nosotros
          en las primeras 48 horas. Nos haremos cargo de los gastos de envío y te
          enviaremos un reemplazo o un reembolso completo.
        </p>

        <div className="bg-surface border border-border p-6 mt-4">
          <p className="text-sm text-cream/70">
            ¿Tienes dudas sobre tu devolución? No te preocupes,{" "}
            <a href="/contacto" className="text-gold hover:underline">contáctanos</a>{" "}
            y lo resolvemos juntos.
          </p>
        </div>
      </div>
    </div>
  )
}
