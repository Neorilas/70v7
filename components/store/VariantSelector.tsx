"use client"

import { cn, sortSizes } from "@/lib/utils"

interface Variant {
  id: number
  size: string | null
  color: string | null
  colorHex: string | null
  stock: number
}

interface VariantSelectorProps {
  variants: Variant[]
  selectedId: number | null
  onSelect: (variant: Variant) => void
}

export function VariantSelector({ variants, selectedId, onSelect }: VariantSelectorProps) {
  const sizes = sortSizes([...new Set(variants.map((v) => v.size).filter(Boolean))] as string[])
  const colors = [...new Set(variants.map((v) => v.color).filter(Boolean))] as string[]
  const hasSizes = sizes.length > 0
  const hasColors = colors.length > 0

  const selectedVariant = variants.find((v) => v.id === selectedId)
  const selectedSize = selectedVariant?.size ?? null
  const selectedColor = selectedVariant?.color ?? null

  function findVariant(size: string | null, color: string | null) {
    return variants.find(
      (v) =>
        (size === null || v.size === size) &&
        (color === null || v.color === color)
    )
  }

  function handleSizeSelect(size: string) {
    const variant = findVariant(size, selectedColor || (colors[0] ?? null))
    if (variant) onSelect(variant)
  }

  function handleColorSelect(color: string) {
    const variant = findVariant(selectedSize || (sizes[0] ?? null), color)
    if (variant) onSelect(variant)
  }

  return (
    <div className="space-y-4">
      {/* Sizes */}
      {hasSizes && (
        <div>
          <p className="text-xs font-cinzel tracking-widest uppercase text-muted mb-2">
            Talla{selectedSize ? `: ${selectedSize}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variant = findVariant(size, selectedColor || (colors[0] ?? null))
              const available = variant && variant.stock > 0
              const isSelected = selectedSize === size

              return (
                <button
                  key={size}
                  onClick={() => handleSizeSelect(size)}
                  disabled={!available}
                  className={cn(
                    "min-w-[44px] h-10 px-3 border text-sm font-cinzel tracking-wider transition-all",
                    isSelected
                      ? "border-gold bg-gold text-bg"
                      : available
                        ? "border-border text-cream hover:border-gold"
                        : "border-border/50 text-muted/40 cursor-not-allowed line-through"
                  )}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Colors */}
      {hasColors && (
        <div>
          <p className="text-xs font-cinzel tracking-widest uppercase text-muted mb-2">
            Color{selectedColor ? `: ${selectedColor}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const variant = findVariant(selectedSize || (sizes[0] ?? null), color)
              const hex = variant?.colorHex || "#888"
              const isSelected = selectedColor === color

              return (
                <button
                  key={color}
                  onClick={() => handleColorSelect(color)}
                  className={cn(
                    "w-9 h-9 rounded-full border-2 transition-all relative",
                    isSelected ? "border-gold scale-110" : "border-border hover:border-cream"
                  )}
                  title={color}
                >
                  <span
                    className="absolute inset-1 rounded-full"
                    style={{ backgroundColor: hex }}
                  />
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
