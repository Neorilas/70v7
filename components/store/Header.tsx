"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/lib/cart"
import { SearchInput } from "./SearchInput"
import { useWishlist } from "@/lib/wishlist"

const NAV_LINKS = [
  { href: "/tienda", label: "Tienda" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/tallajes", label: "Tallajes" },
  { href: "/blog", label: "Blog" },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const totalItems = useCart((s) => s.totalItems)
  const openCart = useCart((s) => s.openCart)
  const wishlistCount = useWishlist((s) => s.items.length)

  return (
    <>
      <div className="bg-gold text-white text-center py-1.5 text-xs font-cinzel tracking-widest">
        Envio gratis a partir de 60&euro;
      </div>
      <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          {/* Mobile hamburger */}
          <button
            className="lg:hidden text-cream p-2 -ml-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              {menuOpen ? (
                <path d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>

          {/* Nav left (desktop) */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-cinzel tracking-wider text-cream/80 hover:text-gold transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Logo center */}
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="70V7"
              width={120}
              height={56}
              className="h-10 w-auto"
              priority
            />
          </Link>

          {/* Right icons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-cream/80 hover:text-gold transition-colors"
              aria-label="Buscar"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
            <Link
              href="/cuenta"
              className="text-cream/80 hover:text-gold transition-colors"
              aria-label="Mi cuenta"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
              </svg>
            </Link>
            <Link
              href="/favoritos"
              className="relative text-cream/80 hover:text-gold transition-colors"
              aria-label="Favoritos"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-crimson text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <button
              onClick={openCart}
              className="relative text-cream/80 hover:text-gold transition-colors"
              aria-label="Carrito"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 6h15l-1.5 9h-12z" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
                <path d="M6 6L5 2H2" />
              </svg>
              {totalItems() > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gold text-bg text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {totalItems()}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav className="lg:hidden border-t border-border bg-bg">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-6 py-4 text-sm font-cinzel tracking-wider text-cream/80 hover:text-gold hover:bg-surface transition-colors border-b border-border"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Search bar slide-down */}
        {searchOpen && (
          <div className="border-t border-border bg-bg px-4 py-3">
            <div className="max-w-xl mx-auto">
              <SearchInput
                autoFocus
                onSearch={() => setSearchOpen(false)}
                placeholder="Buscar productos…"
              />
            </div>
          </div>
        )}
      </header>
    </>
  )
}
