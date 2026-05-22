"use client"

export interface Variant {
  id?: number
  size: string
  color: string
  colorHex: string
  sku: string
  stock: number
  active: boolean
}

interface VariantEditorProps {
  variants: Variant[]
  onChange: (variants: Variant[]) => void
}

export function VariantEditor({ variants, onChange }: VariantEditorProps) {
  function addVariant() {
    onChange([...variants, { size: "", color: "", colorHex: "", sku: "", stock: 0, active: true }])
  }

  function updateVariant(index: number, field: keyof Variant, value: string | number | boolean) {
    const updated = [...variants]
    updated[index] = { ...updated[index], [field]: value }
    onChange(updated)
  }

  function removeVariant(index: number) {
    onChange(variants.filter((_, i) => i !== index))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
          Variantes
        </h3>
        <button
          type="button"
          onClick={addVariant}
          className="text-xs text-gold hover:text-gold-muted font-crimson transition-colors"
        >
          + Añadir variante
        </button>
      </div>

      {variants.length === 0 ? (
        <p className="text-sm text-muted font-crimson py-4">
          No hay variantes. Añade tallas y/o colores.
        </p>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-[1fr_1fr_80px_80px_60px_40px] gap-2 text-xs text-muted font-crimson px-1">
            <span>Talla</span>
            <span>Color</span>
            <span>Hex</span>
            <span>Stock</span>
            <span>SKU</span>
            <span></span>
          </div>
          {variants.map((variant, index) => (
            <div
              key={index}
              className="grid grid-cols-[1fr_1fr_80px_80px_60px_40px] gap-2 items-center"
            >
              <input
                type="text"
                value={variant.size}
                onChange={(e) => updateVariant(index, "size", e.target.value)}
                placeholder="S, M, L..."
                className="bg-bg border border-border px-2 py-1.5 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
              <input
                type="text"
                value={variant.color}
                onChange={(e) => updateVariant(index, "color", e.target.value)}
                placeholder="Negro"
                className="bg-bg border border-border px-2 py-1.5 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
              <div className="flex items-center gap-1">
                <input
                  type="color"
                  value={variant.colorHex || "#000000"}
                  onChange={(e) => updateVariant(index, "colorHex", e.target.value)}
                  className="w-6 h-6 border border-border cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={variant.colorHex}
                  onChange={(e) => updateVariant(index, "colorHex", e.target.value)}
                  placeholder="#000"
                  className="w-full bg-bg border border-border px-1 py-1.5 text-xs text-cream font-mono focus:border-gold focus:outline-none"
                />
              </div>
              <input
                type="number"
                value={variant.stock}
                onChange={(e) => updateVariant(index, "stock", parseInt(e.target.value) || 0)}
                min={0}
                className="bg-bg border border-border px-2 py-1.5 text-sm text-cream font-mono focus:border-gold focus:outline-none"
              />
              <input
                type="text"
                value={variant.sku}
                onChange={(e) => updateVariant(index, "sku", e.target.value)}
                placeholder="SKU"
                className="bg-bg border border-border px-2 py-1.5 text-xs text-cream font-mono focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeVariant(index)}
                className="text-muted hover:text-crimson transition-colors p-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
