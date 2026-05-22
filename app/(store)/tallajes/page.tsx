import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Guia de tallas",
  description: "Guia de tallas para camisetas 70v7. Encuentra tu talla perfecta.",
}

const SIZES = [
  { size: "S", chest: "96", length: "70", shoulder: "44", sleeve: "20" },
  { size: "M", chest: "100", length: "72", shoulder: "46", sleeve: "21" },
  { size: "L", chest: "106", length: "74", shoulder: "49", sleeve: "22" },
  { size: "XL", chest: "112", length: "76", shoulder: "52", sleeve: "23" },
  { size: "2XL", chest: "118", length: "78", shoulder: "55", sleeve: "24" },
]

export default function TallajesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-2">
        Guia de tallas
      </h1>
      <p className="text-sm text-muted mb-8">
        Todas las medidas estan en centimetros. Nuestras camisetas son de corte unisex regular.
      </p>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 font-cinzel text-xs tracking-widest text-gold">Talla</th>
              <th className="text-center py-3 font-cinzel text-xs tracking-widest text-gold">Pecho (cm)</th>
              <th className="text-center py-3 font-cinzel text-xs tracking-widest text-gold">Largo (cm)</th>
              <th className="text-center py-3 font-cinzel text-xs tracking-widest text-gold">Hombro (cm)</th>
              <th className="text-center py-3 font-cinzel text-xs tracking-widest text-gold">Manga (cm)</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((row) => (
              <tr key={row.size} className="border-b border-border/50">
                <td className="py-3 font-cinzel font-bold text-cream text-base">{row.size}</td>
                <td className="text-center py-3 font-mono text-cream/70">{row.chest}</td>
                <td className="text-center py-3 font-mono text-cream/70">{row.length}</td>
                <td className="text-center py-3 font-mono text-cream/70">{row.shoulder}</td>
                <td className="text-center py-3 font-mono text-cream/70">{row.sleeve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tips */}
      <div className="mt-10 space-y-6">
        <div>
          <h2 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-3">
            Como medir
          </h2>
          <ul className="text-sm text-cream/70 space-y-2">
            <li className="flex gap-2">
              <span className="text-gold shrink-0">&bull;</span>
              <span><strong className="text-cream">Pecho:</strong> Mide alrededor de la parte mas ancha del pecho, debajo de las axilas.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold shrink-0">&bull;</span>
              <span><strong className="text-cream">Largo:</strong> Desde el punto mas alto del hombro hasta el borde inferior.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold shrink-0">&bull;</span>
              <span><strong className="text-cream">Hombro:</strong> De costura a costura del hombro.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold shrink-0">&bull;</span>
              <span><strong className="text-cream">Manga:</strong> Desde la costura del hombro hasta el final de la manga.</span>
            </li>
          </ul>
        </div>

        <div className="bg-surface border border-border p-6">
          <p className="text-sm text-cream/70">
            Si estas entre dos tallas, te recomendamos elegir la talla superior para un ajuste mas comodo.
            Si tienes alguna duda, contactanos por WhatsApp.
          </p>
        </div>
      </div>
    </div>
  )
}
