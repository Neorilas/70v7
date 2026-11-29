import type { Metadata } from "next"
import { JsonLd } from "@/components/seo/JsonLd"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Resolvemos tus dudas sobre envíos, tallas, pagos, devoluciones y cuidado de camisetas en 70v7.",
  alternates: { canonical: `${BASE}/preguntas-frecuentes` },
  openGraph: {
    title: "Preguntas frecuentes | 70v7",
    description: "Todo lo que necesitas saber sobre 70v7: envíos, tallas, pagos y más.",
    url: `${BASE}/preguntas-frecuentes`,
  },
}

const FAQS = [
  {
    q: "¿A dónde enviáis?",
    a: "Enviamos a toda la Península y Baleares. Por el momento no realizamos envíos a Canarias, Ceuta ni Melilla.",
  },
  {
    q: "¿Cuánto cuesta el envío?",
    a: "El envío estándar tiene un coste fijo. Es gratis en pedidos a partir de 60 €. Puedes ver los precios exactos en nuestra página de envíos.",
  },
  {
    q: "¿Cuánto tarda en llegar mi pedido?",
    a: "Los pedidos se preparan en 24-48 horas laborables. Una vez enviado, el plazo estimado de entrega es de 3-5 días laborables.",
  },
  {
    q: "¿Puedo devolver un producto?",
    a: "Sí. Tienes 14 días naturales desde la recepción para ejercer tu derecho de desistimiento. El producto debe estar sin usar y con sus etiquetas originales. Consulta nuestra página de devoluciones para más detalles.",
  },
  {
    q: "¿Cómo sé qué talla elegir?",
    a: "Consulta nuestra guía de tallas donde encontrarás las medidas exactas de cada talla (pecho, largo, hombro y manga). Si estás entre dos tallas, te recomendamos la mayor.",
  },
  {
    q: "¿Las camisetas encogen al lavarlas?",
    a: "Nuestras camisetas están pre-encogidas, por lo que el encogimiento es mínimo si sigues las instrucciones de lavado: agua fría o máximo 30°C, y no usar secadora.",
  },
  {
    q: "¿Cómo cuido el estampado?",
    a: "Lava la camiseta del revés, con agua fría y sin lejía. No uses secadora ni planches directamente sobre el estampado. Así durará como el primer día.",
  },
  {
    q: "¿Qué métodos de pago aceptáis?",
    a: "Aceptamos tarjeta de crédito y débito (Visa, Mastercard, etc.) a través de Stripe, una pasarela de pago segura. No almacenamos datos de tu tarjeta.",
  },
  {
    q: "¿Es seguro comprar en 70v7?",
    a: "Sí. Usamos Stripe para procesar pagos de forma segura con cifrado SSL. Tus datos bancarios nunca pasan por nuestros servidores.",
  },
  {
    q: "¿Puedo cambiar mi pedido después de hacerlo?",
    a: "Si tu pedido aún no ha sido enviado, contáctanos lo antes posible por WhatsApp o email y haremos lo posible por modificarlo.",
  },
  {
    q: "¿Hacéis descuentos o promociones?",
    a: "De vez en cuando lanzamos promociones y colecciones especiales. Síguenos en redes sociales para enterarte el primero.",
  },
  {
    q: "¿Las camisetas son unisex?",
    a: "Sí. Todas nuestras camisetas tienen corte unisex regular. Consulta la guía de tallas para encontrar tu ajuste ideal.",
  },
  {
    q: "¿Puedo hacer un pedido como regalo?",
    a: "Por supuesto. Si quieres que lo enviemos directamente al destinatario, simplemente pon su dirección en los datos de envío.",
  },
]

function faqPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  }
}

export default function PreguntasFrecuentesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <JsonLd data={faqPageJsonLd()} />

      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Preguntas frecuentes
      </h1>

      <div className="space-y-6">
        {FAQS.map((faq, i) => (
          <details key={i} className="group border border-border">
            <summary className="flex items-center justify-between cursor-pointer px-4 py-3 hover:bg-surface/50 transition-colors">
              <span className="text-sm font-bold text-cream pr-4">{faq.q}</span>
              <span className="text-gold shrink-0 transition-transform group-open:rotate-45 text-lg">
                +
              </span>
            </summary>
            <div className="px-4 pb-4 text-sm text-cream/80 leading-relaxed">
              {faq.a}
            </div>
          </details>
        ))}
      </div>

      <div className="bg-surface border border-border p-6 mt-8">
        <p className="text-sm text-cream/70">
          ¿No encuentras lo que buscas? Escríbenos por{" "}
          <a href="/contacto" className="text-gold hover:underline">nuestro formulario de contacto</a>{" "}
          o por WhatsApp y te ayudaremos encantados.
        </p>
      </div>
    </div>
  )
}
