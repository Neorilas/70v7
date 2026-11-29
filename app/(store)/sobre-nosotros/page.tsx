import type { Metadata } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description:
    "Conoce la historia de 70v7: ropa católica con estética friki. Hasta 70 veces 7 — camisetas que mezclan fe y cultura pop.",
  alternates: { canonical: `${BASE}/sobre-nosotros` },
  openGraph: {
    title: "Sobre nosotros | 70v7",
    description: "Conoce la historia de 70v7: ropa católica con estética friki.",
    url: `${BASE}/sobre-nosotros`,
  },
}

export default function SobreNosotrosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Sobre nosotros
      </h1>

      <div className="space-y-6 text-sm text-cream/80 leading-relaxed">
        <p className="text-base text-cream">
          <strong className="font-cinzel text-gold">&ldquo;Hasta 70 veces 7&rdquo;</strong>{" "}
          — Mateo 18:22
        </p>

        <p>
          70v7 nació de una idea sencilla: llevar la fe católica con orgullo, sin
          renunciar a la estética que nos gusta. Camisetas que mezclan iconografía
          cristiana con cultura pop, diseños que puedes vestir a misa y al
          concierto sin pestañear.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Nuestra misión
        </h2>
        <p>
          Queremos romper el molde de la &ldquo;ropa católica&rdquo; aburrida. Creemos
          que la fe se vive con alegría, y la ropa que llevas es una forma más de
          compartirla. Cada diseño tiene un mensaje, una referencia bíblica o un
          guiño a la tradición que merece ser contado.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Por qué 70v7
        </h2>
        <p>
          El nombre viene del Evangelio de Mateo. Cuando Pedro pregunta cuántas
          veces hay que perdonar, Jesús responde: &ldquo;No te digo hasta siete
          veces, sino hasta setenta veces siete&rdquo;. Esa generosidad radical es
          el espíritu que ponemos en cada camiseta.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Qué hacemos diferente
        </h2>
        <ul className="space-y-2">
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Diseños originales que conectan fe y cultura friki.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Algodón de calidad, estampados duraderos.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Tiradas limitadas: cuando se acaba, se acaba.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold shrink-0">&bull;</span>
            <span>Envío en Península y Baleares, con envío gratis a partir de 60&nbsp;€.</span>
          </li>
        </ul>

        <div className="bg-surface border border-border p-6 mt-8">
          <p className="text-sm text-cream/70">
            ¿Tienes alguna pregunta o quieres saber más? Escríbenos por{" "}
            <a href="/contacto" className="text-gold hover:underline">
              nuestro formulario de contacto
            </a>{" "}
            o por WhatsApp. Estamos encantados de charlar.
          </p>
        </div>
      </div>
    </div>
  )
}
