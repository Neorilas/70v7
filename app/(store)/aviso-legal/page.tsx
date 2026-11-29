import type { Metadata } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Aviso legal de 70v7. Datos del responsable y cumplimiento de la LSSI.",
  alternates: { canonical: `${BASE}/aviso-legal` },
  robots: { index: false, follow: true },
}

export default function AvisoLegalPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Aviso legal
      </h1>

      <div className="space-y-6 text-sm text-cream/80 leading-relaxed">
        <p>
          En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la
          Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se
          informa de los siguientes datos del titular del sitio web:
        </p>

        <div className="bg-surface border border-border p-6">
          <ul className="space-y-2">
            <li><strong className="text-cream">Titular:</strong> 70v7</li>
            <li><strong className="text-cream">Domicilio:</strong> [Dirección fiscal]</li>
            <li><strong className="text-cream">NIF/CIF:</strong> [Número de identificación fiscal]</li>
            <li><strong className="text-cream">Email:</strong> info@70v7.es</li>
            <li><strong className="text-cream">Sitio web:</strong> {BASE}</li>
          </ul>
        </div>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Objeto
        </h2>
        <p>
          Este sitio web tiene como finalidad la venta online de ropa y accesorios
          bajo la marca 70v7, así como la difusión de información relacionada con
          sus productos y actividad.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Propiedad intelectual e industrial
        </h2>
        <p>
          Todos los contenidos del sitio web (textos, imágenes, diseños, logos,
          código fuente) son propiedad de 70v7 o de sus licenciantes y están
          protegidos por las leyes de propiedad intelectual e industrial. Queda
          prohibida su reproducción, distribución o transformación sin
          autorización expresa.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Responsabilidad
        </h2>
        <p>
          70v7 no se responsabiliza de los daños que pudieran derivarse del uso del
          sitio web, ni garantiza la ausencia de errores o interrupciones en el
          servicio, aunque se esforzará por mantener la información actualizada y
          corregir cualquier error.
        </p>

        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream pt-4">
          Legislación aplicable
        </h2>
        <p>
          Para la resolución de cualquier controversia, serán competentes los
          juzgados y tribunales del domicilio del titular, salvo que la normativa
          vigente establezca otro fuero.
        </p>

        <p className="text-xs text-muted pt-4">
          Última actualización: noviembre 2026
        </p>
      </div>
    </div>
  )
}
