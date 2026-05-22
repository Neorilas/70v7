"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/Badge"
import { formatPrice } from "@/lib/utils"

interface ProductCardProps {
  slug: string
  name: string
  price: number
  comparePrice: number | null
  mainImage: string | null
  totalStock: number
  collection?: { name: string; slug: string } | null
}

export function ProductCard({
  slug,
  name,
  price,
  comparePrice,
  mainImage,
  totalStock,
  collection,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false)
  const soldOut = totalStock === 0
  const onSale = comparePrice && comparePrice > price

  return (
    <Link href={`/tienda/${slug}`} className="group block">
      {/* Image */}
      <div className="relative aspect-square bg-surface overflow-hidden mb-3">
        {mainImage && !imgError ? (
          <Image
            src={mainImage}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted/30">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {soldOut && <Badge variant="soldout">Agotado</Badge>}
          {onSale && !soldOut && <Badge variant="sale">Oferta</Badge>}
        </div>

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
      <h3 className="text-sm text-cream group-hover:text-gold transition-colors leading-snug">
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
  )
}
