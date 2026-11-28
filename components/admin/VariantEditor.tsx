"use client"

import { useState } from "react"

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

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]
const CHILD_SIZES = ["2", "4", "6", "8", "10", "12", "14"]

type SizeCategory = "adulto" | "infantil"

export function VariantEditor({ variants, onChange }: VariantEditorProps) {
  const [showSizeGenerator, setShowSizeGenerator] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<SizeCategory>("adulto")
  const [selectedColor, setSelectedColor] = useState("")
  const [selectedColorHex, setSelectedColorHex] = useState("#000000")
  const [defaultStock, setDefaultStock] = useState(0)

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

  function generateSizes() {
    const sizes = selectedCategory === "adulto" ? ADULT_SIZES : CHILD_SIZES
    const existingSizes = new Set(
      variants
        .filter((v) => v.color === selectedColor)
        .map((v) => v.size)
    )

    const newVariants: Variant[] = sizes
      .filter((size) => !existingSizes.has(size))
      .map((size) => ({
        size,
        color: selectedColor,
        colorHex: selectedColor ? selectedColorHex : "",
        sku: "",
        stock: defaultStock,
        active: true,
      }))

    if (newVariants.length === 0) {
      return
    }

    onChange([...variants, ...newVariants])
    setShowSizeGenerator(false)
    setSelectedColor("")
    setSelectedColorHex("#000000")
    setDefaultStock(0)
  }

  function addSingleSize(size: string) {
    const exists = variants.some((v) => v.size === size && v.color === "")
    if (exists) return
    onChange([...variants, { size, color: "", colorHex: "", sku: "", stock: 0, active: true }])
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
          Variantes
        </h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSizeGenerator(!showSizeGenerator)}
            className="text-xs text-gold hover:text-gold-muted font-crimson transition-colors"
          >
            {showSizeGenerator ? "Cancelar" : "Generar tallas"}
          </button>
          <button
            type="button"
            onClick={addVariant}
            className="text-xs text-gold hover:text-gold-muted font-crimson transition-colors"
          >
            + Añadir variante
          </button>
        </div>
      </div>

      {showSizeGenerator && (
        <div className="bg-bg border border-border p-4 mb-4 space-y-4">
          <div className="flex items-center gap-4">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Categoría</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("adulto")}
                  className={`px-3 py-1.5 text-xs font-crimson transition-colors ${
                    selectedCategory === "adulto"
                      ? "bg-gold text-bg"
                      : "bg-surface text-cream border border-border hover:border-gold"
                  }`}
                >
                  Adulto
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("infantil")}
                  className={`px-3 py-1.5 text-xs font-crimson transition-colors ${
                    selectedCategory === "infantil"
                      ? "bg-gold text-bg"
                      : "bg-surface text-cream border border-border hover:border-gold"
                  }`}
                >
                  Infantil
                </button>
              </div>
            </div>
          </div>

          <div className="text-xs text-muted font-crimson">
            Tallas: {(selectedCategory === "adulto" ? ADULT_SIZES : CHILD_SIZES).join(", ")}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Color (opcional)</label>
              <input
                type="text"
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                placeholder="Negro, Blanco..."
                className="w-full bg-surface border border-border px-2 py-1.5 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Hex color</label>
              <div className="flex items-center gap-1">
                <input
                  type="color"
                  value={selectedColorHex}
                  onChange={(e) => setSelectedColorHex(e.target.value)}
                  className="w-6 h-6 border border-border cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={selectedColorHex}
                  onChange={(e) => setSelectedColorHex(e.target.value)}
                  className="w-full bg-surface border border-border px-1 py-1.5 text-xs text-cream font-mono focus:border-gold focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Stock por talla</label>
              <input
                type="number"
                value={defaultStock}
                onChange={(e) => setDefaultStock(parseInt(e.target.value) || 0)}
                min={0}
                className="w-full bg-surface border border-border px-2 py-1.5 text-sm text-cream font-mono focus:border-gold focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={generateSizes}
                className="w-full bg-gold text-bg px-3 py-1.5 text-xs font-cinzel font-semibold uppercase hover:bg-gold-muted transition-colors"
              >
                Generar todas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick-add size buttons */}
      {!showSizeGenerator && variants.length === 0 && (
        <div className="bg-bg border border-dashed border-border p-4 mb-3 space-y-3">
          <p className="text-xs text-muted font-crimson">Añadir talla individual:</p>
          <div className="space-y-2">
            <div>
              <span className="text-[10px] text-muted font-crimson uppercase tracking-wider">Adulto</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {ADULT_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => addSingleSize(size)}
                    disabled={variants.some((v) => v.size === size && v.color === "")}
                    className="px-2.5 py-1 text-xs font-crimson bg-surface border border-border text-cream hover:border-gold hover:text-gold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-muted font-crimson uppercase tracking-wider">Infantil</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {CHILD_SIZES.map((size) => (
                  <button
                    key={`child-${size}`}
                    type="button"
                    onClick={() => addSingleSize(size)}
                    disabled={variants.some((v) => v.size === size && v.color === "")}
                    className="px-2.5 py-1 text-xs font-crimson bg-surface border border-border text-cream hover:border-gold hover:text-gold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {variants.length === 0 && !showSizeGenerator ? (
        <p className="text-sm text-muted font-crimson py-2">
          No hay variantes. Usa los botones de arriba o &quot;Generar tallas&quot; para crear todas de golpe.
        </p>
      ) : variants.length > 0 ? (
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

          {/* Quick add more sizes when variants already exist */}
          <div className="pt-3 border-t border-border mt-3">
            <p className="text-[10px] text-muted font-crimson uppercase tracking-wider mb-1.5">Añadir talla rápida</p>
            <div className="flex flex-wrap gap-1">
              {ADULT_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => addSingleSize(size)}
                  disabled={variants.some((v) => v.size === size && v.color === "")}
                  className="px-2 py-0.5 text-[10px] font-crimson bg-surface border border-border text-cream hover:border-gold hover:text-gold transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                >
                  {size}
                </button>
              ))}
              <span className="text-muted text-[10px] self-center mx-1">|</span>
              {CHILD_SIZES.map((size) => (
                <button
                  key={`child-${size}`}
                  type="button"
                  onClick={() => addSingleSize(size)}
                  disabled={variants.some((v) => v.size === size && v.color === "")}
                  className="px-2 py-0.5 text-[10px] font-crimson bg-surface border border-border text-cream hover:border-gold hover:text-gold transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
