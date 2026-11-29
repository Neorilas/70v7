"use client"

import Link from "next/link"
import { useWishlist } from "@/lib/wishlist"
import { ProductCardWishlist } from "./ProductCardWishlist"

export default function FavoritosPage() {
  const items = useWishlist((s) => s.items)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="font-cinzel text-2xl tracking-widest uppercase text-cream">
          Mis favoritos
        </h1>
        <div className="w-12 h-0.5 bg-gold/40 mt-3" />
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((item) => (
            <ProductCardWishlist key={item.productId} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            className="mx-auto text-muted/30 fill-none mb-6"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <p className="text-cream/60 mb-6">No tienes favoritos aún</p>
          <Link
            href="/tienda"
            className="inline-block border-2 border-gold text-gold px-8 py-3 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition-all duration-300"
          >
            Explorar tienda
          </Link>
        </div>
      )}
    </div>
  )
}
