"use client"

import { useState } from "react"
import Link from "next/link"
import { VariantSelector } from "@/components/store/VariantSelector"
import { SizeGuide } from "@/components/store/SizeGuide"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { useCart } from "@/lib/cart"
import { showCartToast } from "@/lib/toast"
import { formatPrice } from "@/lib/utils"

interface Variant {
  id: number
  size: string | null
  color: string | null
  colorHex: string | null
  stock: number
}

interface Product {
  id: number
  slug: string
  name: string
  shortDesc: string | null
  price: number
  comparePrice: number | null
  collection: { id: number; name: string; slug: string } | null
  images: { id: number; url: string; altText: string | null }[]
  variants: Variant[]
}

interface Props {
  product: Product
}

export function ProductDetail({ product }: Props) {
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    product.variants[0] || null
  )
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const addItem = useCart((s) => s.addItem)

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
  const soldOut = totalStock === 0
  const selectedSoldOut = selectedVariant ? selectedVariant.stock === 0 : true

  function handleAddToCart() {
    if (!selectedVariant || selectedSoldOut) return

    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      imageUrl: product.images[0]?.url || "",
      size: selectedVariant.size,
      color: selectedVariant.color,
      price: product.price,
    })

    showCartToast({
      productName: product.name,
      size: selectedVariant.size,
      imageUrl: product.images[0]?.url || "",
    })
  }

  return (
    <div className="flex flex-col">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted mb-4">
        <Link href="/tienda" className="hover:text-gold transition-colors">Tienda</Link>
        {product.collection && (
          <>
            <span>/</span>
            <Link
              href={`/colecciones/${product.collection.slug}`}
              className="hover:text-gold transition-colors"
            >
              {product.collection.name}
            </Link>
          </>
        )}
      </nav>

      {/* Name + Price */}
      <h1 className="font-cinzel text-2xl md:text-3xl font-bold text-cream tracking-wider mb-2">
        {product.name}
      </h1>

      <div className="flex items-center gap-3 mb-4">
        <span className="font-mono text-xl text-gold">{formatPrice(product.price)}</span>
        {product.comparePrice && (
          <span className="font-mono text-sm text-muted line-through">
            {formatPrice(product.comparePrice)}
          </span>
        )}
        {product.comparePrice && (
          <Badge variant="sale">
            -{Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
          </Badge>
        )}
      </div>

      {/* Short description */}
      {product.shortDesc && (
        <p className="text-sm text-cream/70 leading-relaxed mb-6">{product.shortDesc}</p>
      )}

      {/* Variants */}
      {product.variants.length > 0 && (
        <div className="mb-6">
          <VariantSelector
            variants={product.variants}
            selectedId={selectedVariant?.id ?? null}
            onSelect={setSelectedVariant}
          />
        </div>
      )}

      {/* Size guide link */}
      <button
        onClick={() => setSizeGuideOpen(true)}
        className="text-xs text-muted hover:text-gold transition-colors underline underline-offset-4 mb-6 w-fit"
      >
        Guia de tallas
      </button>

      {/* Stock info */}
      {selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 3 && (
        <p className="text-xs text-crimson mb-3">
          Solo quedan {selectedVariant.stock} unidades
        </p>
      )}

      {/* Add to cart */}
      <Button
        size="lg"
        className="w-full"
        onClick={handleAddToCart}
        disabled={soldOut || selectedSoldOut || !selectedVariant}
      >
        {soldOut
          ? "Agotado"
          : selectedSoldOut
            ? "Talla agotada"
            : "Agregar al carrito"
        }
      </Button>

      <SizeGuide open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  )
}
