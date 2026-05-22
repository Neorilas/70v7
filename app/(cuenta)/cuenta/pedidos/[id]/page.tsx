"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"
import { Badge } from "@/components/ui/Badge"
import { Skeleton } from "@/components/ui/Skeleton"

interface OrderItem {
  productName: string
  size: string | null
  color: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
  image: string | null
  productSlug: string | null
}

interface OrderDetail {
  id: number
  orderNumber: string
  status: string
  subtotal: number
  shippingCost: number
  discountAmount: number
  total: number
  items: OrderItem[]
  shippingName: string
  shippingAddress1: string
  shippingAddress2: string | null
  shippingCity: string
  shippingProvince: string | null
  shippingPostalCode: string
  shippingPhone: string | null
  trackingNumber: string | null
  trackingUrl: string | null
  createdAt: string
}

const STATUS_MAP: Record<string, { label: string; variant: "gold" | "default" | "success" | "danger" }> = {
  pending: { label: "Pendiente", variant: "default" },
  paid: { label: "Pagado", variant: "gold" },
  processing: { label: "Preparando", variant: "gold" },
  shipped: { label: "Enviado", variant: "success" },
  delivered: { label: "Entregado", variant: "success" },
  cancelled: { label: "Cancelado", variant: "danger" },
  refunded: { label: "Reembolsado", variant: "danger" },
}

export default function OrderDetailPage() {
  const params = useParams()
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function fetchOrder() {
      const res = await fetch(`/api/account/orders?id=${params.id}`)
      if (res.ok) {
        const data = await res.json()
        setOrder(data.order || null)
        if (!data.order) setError(true)
      } else {
        setError(true)
      }
      setLoading(false)
    }
    fetchOrder()
  }, [params.id])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="text-center py-16">
        <p className="text-cream/50 font-crimson text-lg mb-4">Pedido no encontrado</p>
        <Link
          href="/cuenta"
          className="text-gold font-crimson hover:text-gold-muted transition-colors"
        >
          Volver a mis pedidos
        </Link>
      </div>
    )
  }

  const status = STATUS_MAP[order.status] || { label: order.status, variant: "default" as const }

  return (
    <>
      <Link
        href="/cuenta"
        className="inline-flex items-center gap-1 text-sm font-crimson text-muted hover:text-gold transition-colors mb-6"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Volver a pedidos
      </Link>

      <div className="flex flex-wrap items-center gap-4 mb-8">
        <h1 className="font-cinzel text-2xl text-cream">{order.orderNumber}</h1>
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-surface border border-border p-5">
          <h2 className="font-cinzel text-sm tracking-wider text-gold mb-3">Fecha</h2>
          <p className="text-sm text-cream/80 font-crimson">
            {new Date(order.createdAt).toLocaleDateString("es-ES", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <div className="bg-surface border border-border p-5">
          <h2 className="font-cinzel text-sm tracking-wider text-gold mb-3">Dirección de envío</h2>
          <div className="text-sm text-cream/80 font-crimson space-y-0.5">
            <p>{order.shippingName}</p>
            <p>{order.shippingAddress1}</p>
            {order.shippingAddress2 && <p>{order.shippingAddress2}</p>}
            <p>
              {order.shippingPostalCode} {order.shippingCity}
              {order.shippingProvince && `, ${order.shippingProvince}`}
            </p>
            {order.shippingPhone && <p>{order.shippingPhone}</p>}
          </div>
        </div>
      </div>

      {order.trackingNumber && (
        <div className="bg-surface border border-gold/20 p-5 mb-8">
          <h2 className="font-cinzel text-sm tracking-wider text-gold mb-2">Seguimiento</h2>
          <p className="font-mono text-sm text-cream">{order.trackingNumber}</p>
          {order.trackingUrl && (
            <a
              href={order.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-sm text-gold hover:text-gold-muted font-crimson transition-colors"
            >
              Ver seguimiento del envío →
            </a>
          )}
        </div>
      )}

      <div className="bg-surface border border-border">
        <div className="p-5 border-b border-border">
          <h2 className="font-cinzel text-sm tracking-wider text-gold">Productos</h2>
        </div>
        <div className="divide-y divide-border">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-4 p-5">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-16 h-16 object-cover bg-border shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                {item.productSlug ? (
                  <Link
                    href={`/tienda/${item.productSlug}`}
                    className="text-sm text-cream hover:text-gold font-crimson transition-colors"
                  >
                    {item.productName}
                  </Link>
                ) : (
                  <p className="text-sm text-cream font-crimson">{item.productName}</p>
                )}
                <p className="text-xs text-muted mt-0.5">
                  {[item.size, item.color].filter(Boolean).join(" · ")}
                  {item.quantity > 1 && ` · x${item.quantity}`}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-sm text-cream">{formatPrice(item.lineTotal)}</p>
                {item.quantity > 1 && (
                  <p className="text-xs text-muted">{formatPrice(item.unitPrice)}/ud</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border p-5 space-y-2">
          <div className="flex justify-between text-sm font-crimson">
            <span className="text-cream/60">Subtotal</span>
            <span className="font-mono text-cream/80">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm font-crimson">
            <span className="text-cream/60">Envío</span>
            <span className="font-mono text-cream/80">
              {order.shippingCost === 0 ? "Gratis" : formatPrice(order.shippingCost)}
            </span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-sm font-crimson">
              <span className="text-cream/60">Descuento</span>
              <span className="font-mono text-gold">-{formatPrice(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-cinzel pt-2 border-t border-border">
            <span className="text-cream">Total</span>
            <span className="font-mono text-gold">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </>
  )
}
