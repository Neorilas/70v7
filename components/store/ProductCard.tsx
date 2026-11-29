"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { formatPrice, cn } from "@/lib/utils"
import { useCart } from "@/lib/cart"
import { useWishlist } from "@/lib/wishlist"
import { showCartToast } from "@/lib/toast"

export interface ProductVariant {
  id: number
  size: string | null
  color: string | null
  colorHex: string | null
  stock: number
}

interface ProductCardProps {
  productId: number
  slug: string
  name: string
  price: number
  comparePrice: number | null
  mainImage: string | null
  totalStock: number
  collection?: { name: string; slug: string } | null
  variants?: ProductVariant[]
}

export function ProductCard({
  productId,
  slug,
  name,
  price,
  comparePrice,
  mainImage,
  totalStock,
  collection,
  variants = [],
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false)
  const [showSizes, setShowSizes] = useState(false)
  const [added, setAdded] = useState(false)
  const sizeRef = useRef<HTMLDivElement>(null)
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const addItem = useCart((s) => s.addItem)
  const toggleItem = useWishlist((s) => s.toggleItem)
  const inWishlist = useWishlist((s) => s.items.some((i) => i.productId === productId))

  const soldOut = totalStock === 0
  const onSale = comparePrice && comparePrice > price

  const availableVariants = variants.filter((v) => v.stock > 0)
  const sizes = [...new Set(availableVariants.map((v) => v.size).filter(Boolean))] as string[]

  useEffect(() => {
    return () => { if (addedTimer.current) clearTimeout(addedTimer.current) }
  }, [])

  useEffect(() => {
    if (!showSizes) return
    function handleClickOutside(e: MouseEvent) {
      if (sizeRef.current && !sizeRef.current.contains(e.target as Node)) {
        setShowSizes(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [showSizes])

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()

    if (availableVariants.length === 1) {
      addToCart(availableVariants[0])
    } else {
      setShowSizes(true)
    }
  }

  function handleSizeSelect(e: React.MouseEvent, variant: ProductVariant) {
    e.preventDefault()
    e.stopPropagation()
    addToCart(variant)
    setShowSizes(false)
  }

  function addToCart(variant: ProductVariant) {
    addItem({
      variantId: variant.id,
      productId,
      productName: name,
      productSlug: slug,
      imageUrl: mainImage ?? "",
      size: variant.size,
      color: variant.color,
      price,
    })
    showCartToast({ productName: name, size: variant.size, imageUrl: mainImage ?? "" })
    setAdded(true)
    if (addedTimer.current) clearTimeout(addedTimer.current)
    addedTimer.current = setTimeout(() => setAdded(false), 1200)
  }

  const canQuickAdd = !soldOut && availableVariants.length > 0

  return (
    <div className="group relative">
      <Link href={`/tienda/${slug}`} className="block">
        {/* Image */}
        <div className="relative aspect-square bg-surface overflow-hidden mb-3 border border-transparent group-hover:border-gold/10 transition-all duration-500">
          {mainImage && !imgError ? (
            <Image
              src={mainImage}
              alt={name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted/20 bg-gradient-to-br from-surface to-bg">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {soldOut && <Badge variant="soldout">Agotado</Badge>}
            {onSale && !soldOut && <Badge variant="sale">Oferta</Badge>}
          </div>

          {/* Quick add button */}
          {canQuickAdd && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-100 md:opacity-0 md:group-hover:opacity-100 group-focus-within:opacity-100 translate-y-0 md:translate-y-2 md:group-hover:translate-y-0 transition-all duration-300 z-10">
              <button
                onClick={handleQuickAdd}
                className={cn(
                  "text-[10px] font-cinzel tracking-widest uppercase backdrop-blur-sm px-4 py-2 transition-all duration-300 cursor-pointer",
                  added
                    ? "bg-gold/90 text-bg"
                    : "bg-bg/70 text-cream/80 hover:bg-gold/80 hover:text-bg"
                )}
              >
                {added ? "✓ Añadido" : "Añadir"}
              </button>
            </div>
          )}

          {/* Quick view hint for sold out or no variants */}
          {!canQuickAdd && !soldOut && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              <span className="text-[10px] font-cinzel tracking-widest uppercase text-cream/80 bg-bg/70 backdrop-blur-sm px-3 py-1.5">
                Ver producto
              </span>
            </div>
          )}

          {/* Overlay on sold out */}
          {soldOut && (
            <div className="absolute inset-0 bg-bg/40" />
          )}
        </div>

        {/* Info */}
        {collection && (
          <p className="text-[10px] font-cinzel tracking-widest uppercase text-muted mb-1">
            {collection.name}
          </p>
        )}
        <h3 className="text-sm text-cream group-hover:text-gold transition-colors duration-300 leading-snug">
          {name}
        </h3>
        <div className="flex items-center gap-2 mt-1.5">
          <span className={`font-mono text-sm ${soldOut ? "text-muted" : "text-gold"}`}>
            {formatPrice(price)}
          </span>
          {onSale && (
            <span className="font-mono text-xs text-muted line-through">
              {formatPrice(comparePrice)}
            </span>
          )}
        </div>
      </Link>

      {/* Size selector popover */}
      {showSizes && (
        <div
          ref={sizeRef}
          className="absolute left-0 right-0 top-[calc(100%-3.5rem)] z-20 mx-1"
          onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
        >
          <div className="bg-bg/95 backdrop-blur-md border border-gold/20 p-3 shadow-xl">
            <p className="text-[10px] font-cinzel tracking-widest uppercase text-muted mb-2 text-center">
              Elige talla
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {sizes.map((size) => {
                const variant = availableVariants.find((v) => v.size === size)
                if (!variant) return null
                return (
                  <button
                    key={size}
                    onClick={(e) => handleSizeSelect(e, variant)}
                    className="min-w-[36px] h-8 px-2 border border-border text-xs font-cinzel tracking-wider text-cream hover:border-gold hover:bg-gold hover:text-bg transition-all cursor-pointer"
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wishlist heart */}
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          toggleItem({ productId, slug, name, price, imageUrl: mainImage || "" })
        }}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-bg/60 backdrop-blur-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300"
        aria-label={inWishlist ? "Quitar de favoritos" : "Añadir a favoritos"}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          className={`transition-colors duration-300 ${inWishlist ? "text-crimson fill-crimson" : "text-cream/70 fill-none"}`}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
    </div>
  )
}
