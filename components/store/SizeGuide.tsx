"use client"

import { Modal } from "@/components/ui/Modal"

interface SizeGuideProps {
  open: boolean
  onClose: () => void
}

const SIZES = [
  { size: "S", chest: "96", length: "70", shoulder: "44" },
  { size: "M", chest: "100", length: "72", shoulder: "46" },
  { size: "L", chest: "106", length: "74", shoulder: "49" },
  { size: "XL", chest: "112", length: "76", shoulder: "52" },
  { size: "2XL", chest: "118", length: "78", shoulder: "55" },
]

export function SizeGuide({ open, onClose }: SizeGuideProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-cinzel text-lg tracking-wider text-cream">Guia de tallas</h2>
          <button onClick={onClose} className="text-muted hover:text-cream transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-muted mb-4">Medidas en centimetros. Camiseta unisex corte regular.</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 font-cinzel text-xs tracking-wider text-gold">Talla</th>
              <th className="text-center py-2 font-cinzel text-xs tracking-wider text-gold">Pecho</th>
              <th className="text-center py-2 font-cinzel text-xs tracking-wider text-gold">Largo</th>
              <th className="text-center py-2 font-cinzel text-xs tracking-wider text-gold">Hombro</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((row) => (
              <tr key={row.size} className="border-b border-border/50">
                <td className="py-2.5 font-cinzel font-bold text-cream">{row.size}</td>
                <td className="text-center py-2.5 font-mono text-muted">{row.chest}</td>
                <td className="text-center py-2.5 font-mono text-muted">{row.length}</td>
                <td className="text-center py-2.5 font-mono text-muted">{row.shoulder}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
