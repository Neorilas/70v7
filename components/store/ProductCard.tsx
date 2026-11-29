"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { useWishlist } from "@/lib/wishlist"
import { formatPrice } from "@/lib/utils"

interface ProductCardProps {
  productId: number
  slug: string
  name: string
  price: number
  comparePrice: number | null
  mainImage: string | null
  totalStock: number
  collection?: { name: string; slug: string } | null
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
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false)
  const toggleItem = useWishlist((s) => s.toggleItem)
  const isInWishlist = useWishlist((s) => s.isInWishlist)
  const inWishlist = isInWishlist(productId)
  const soldOut = totalStock === 0
  const onSale = comparePrice && comparePrice > price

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

          {/* Quick view hint */}
          {!soldOut && (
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
