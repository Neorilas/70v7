"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useWishlist, type WishlistItem } from "@/lib/wishlist"
import { formatPrice } from "@/lib/utils"

interface Props {
  item: WishlistItem
}

export function ProductCardWishlist({ item }: Props) {
  const [imgError, setImgError] = useState(false)
  const removeItem = useWishlist((s) => s.removeItem)

  return (
    <div className="group relative">
      <Link href={`/tienda/${item.slug}`} className="block">
        <div className="relative aspect-square bg-surface overflow-hidden mb-3 border border-transparent group-hover:border-gold/10 transition-all duration-500">
          {item.imageUrl && !imgError ? (
            <Image
              src={item.imageUrl}
              alt={item.name}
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
          <div className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        <h3 className="text-sm text-cream group-hover:text-gold transition-colors duration-300 leading-snug">
          {item.name}
        </h3>
        <div className="mt-1.5">
          <span className="font-mono text-sm text-gold">
            {formatPrice(item.price)}
          </span>
        </div>
      </Link>

      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          removeItem(item.productId)
        }}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-bg/60 backdrop-blur-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300"
        aria-label="Quitar de favoritos"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          className="text-crimson fill-crimson transition-colors duration-300"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
    </div>
  )
}
