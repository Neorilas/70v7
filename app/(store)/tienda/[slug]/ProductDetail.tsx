"use client"

import { useState } from "react"
import Link from "next/link"
import { VariantSelector } from "@/components/store/VariantSelector"
import { SizeGuide } from "@/components/store/SizeGuide"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { useCart } from "@/lib/cart"
import { useWishlist } from "@/lib/wishlist"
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
  const toggleWishlist = useWishlist((s) => s.toggleItem)
  const isInWishlist = useWishlist((s) => s.isInWishlist)
  const inWishlist = isInWishlist(product.id)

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
      <div className="flex items-start justify-between gap-3 mb-2">
        <h1 className="font-cinzel text-2xl md:text-3xl font-bold text-cream tracking-wider">
          {product.name}
        </h1>
        <button
          onClick={() =>
            toggleWishlist({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              imageUrl: product.images[0]?.url || "",
            })
          }
          className="shrink-0 mt-1 p-2 rounded-full hover:bg-surface transition-colors"
          aria-label={inWishlist ? "Quitar de favoritos" : "Añadir a favoritos"}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            className={`transition-colors duration-300 ${inWishlist ? "text-crimson fill-crimson" : "text-muted fill-none"}`}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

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
