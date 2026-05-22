"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useCart, type CartItem } from "@/lib/cart"
import { formatPrice } from "@/lib/utils"

const FREE_SHIPPING_THRESHOLD = 60

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotal } = useCart()
  const drawerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeCart()
    }
    if (isOpen) window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, closeCart])

  const currentSubtotal = subtotal()
  const remaining = FREE_SHIPPING_THRESHOLD - currentSubtotal
  const shippingProgress = Math.min((currentSubtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:block"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed z-50 bg-bg border-l border-border transition-transform duration-300 ease-in-out
          inset-0 lg:inset-y-0 lg:right-0 lg:left-auto lg:w-[420px]
          ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-cinzel text-sm tracking-widest uppercase text-cream">
              Carrito
            </h2>
            <button
              onClick={closeCart}
              className="text-muted hover:text-cream transition-colors p-1"
              aria-label="Cerrar carrito"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 6l12 12M6 18L18 6" />
              </svg>
            </button>
          </div>

          {/* Shipping progress */}
          {items.length > 0 && (
            <div className="px-6 py-3 border-b border-border">
              {remaining > 0 ? (
                <p className="text-xs text-muted mb-2">
                  Te faltan <span className="text-gold font-semibold">{formatPrice(remaining)}</span> para envio gratis
                </p>
              ) : (
                <p className="text-xs text-gold mb-2">Envio gratis incluido</p>
              )}
              <div className="h-1 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold transition-all duration-500 rounded-full"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Items */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4 opacity-30">
                  <path d="M6 6h15l-1.5 9h-12z" />
                  <circle cx="9" cy="20" r="1" />
                  <circle cx="18" cy="20" r="1" />
                  <path d="M6 6L5 2H2" />
                </svg>
                <p className="text-sm">Tu carrito esta vacio</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {items.map((item) => (
                  <CartItemRow
                    key={item.variantId}
                    item={item}
                    onRemove={() => removeItem(item.variantId)}
                    onUpdateQty={(qty) => updateQuantity(item.variantId, qty)}
                  />
                ))}
              </ul>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="border-t border-border px-6 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-cinzel text-sm tracking-wider uppercase text-cream">Subtotal</span>
                <span className="font-mono text-lg text-gold">{formatPrice(currentSubtotal)}</span>
              </div>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="block w-full bg-gold text-bg text-center py-3.5 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold-muted transition-colors"
              >
                Finalizar pedido
              </Link>
              <button
                onClick={closeCart}
                className="block w-full text-center text-xs text-muted hover:text-cream transition-colors"
              >
                Seguir comprando
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function CartItemRow({
  item,
  onRemove,
  onUpdateQty,
}: {
  item: CartItem
  onRemove: () => void
  onUpdateQty: (qty: number) => void
}) {
  return (
    <li className="flex gap-4">
      <Link href={`/tienda/${item.productSlug}`} className="shrink-0">
        <div className="w-20 h-20 bg-surface relative overflow-hidden">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.productName}
              fill
              className="object-cover"
              sizes="80px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted text-xs">
              Sin imagen
            </div>
          )}
        </div>
      </Link>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-cream truncate">{item.productName}</p>
        {(item.size || item.color) && (
          <p className="text-xs text-muted mt-0.5">
            {[item.size, item.color].filter(Boolean).join(" / ")}
          </p>
        )}
        <p className="font-mono text-sm text-gold mt-1">{formatPrice(item.price)}</p>
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => onUpdateQty(item.quantity - 1)}
            className="w-6 h-6 flex items-center justify-center border border-border text-xs text-muted hover:text-cream hover:border-cream transition-colors"
          >
            &minus;
          </button>
          <span className="font-mono text-sm text-cream w-6 text-center">{item.quantity}</span>
          <button
            onClick={() => onUpdateQty(item.quantity + 1)}
            className="w-6 h-6 flex items-center justify-center border border-border text-xs text-muted hover:text-cream hover:border-cream transition-colors"
          >
            +
          </button>
          <button
            onClick={onRemove}
            className="ml-auto text-muted hover:text-crimson transition-colors"
            aria-label="Eliminar"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 6h18M8 6V4h8v2M5 6l1 14h12l1-14" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  )
}
