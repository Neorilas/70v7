"use client"

import { useEffect, useState } from "react"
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

interface Order {
  id: number
  orderNumber: string
  status: string
  total: number
  itemCount: number
  items: OrderItem[]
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

export default function CuentaPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchOrders()
  }, [page])

  async function fetchOrders() {
    setLoading(true)
    const res = await fetch(`/api/account/orders?page=${page}&limit=10`)
    if (res.ok) {
      const data = await res.json()
      setOrders(data.orders)
      setTotalPages(data.pagination.totalPages)
    }
    setLoading(false)
  }

  return (
    <>
      <h1 className="font-cinzel text-2xl text-cream mb-8">Mis pedidos</h1>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-cream/50 font-crimson text-lg mb-4">Aún no tienes pedidos</p>
          <Link
            href="/tienda"
            className="inline-block font-cinzel text-sm tracking-wider text-gold border border-gold px-6 py-3 hover:bg-gold hover:text-bg transition-colors"
          >
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = STATUS_MAP[order.status] || { label: order.status, variant: "default" as const }
            return (
              <Link
                key={order.id}
                href={`/cuenta/pedidos/${order.id}`}
                className="block bg-surface border border-border p-5 hover:border-gold/30 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="font-mono text-sm text-gold">{order.orderNumber}</span>
                    <p className="text-xs text-muted mt-1">
                      {new Date(order.createdAt).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={status.variant}>{status.label}</Badge>
                    <span className="font-mono text-sm text-cream">{formatPrice(order.total)}</span>
                  </div>
                </div>
                <div className="flex gap-3 overflow-x-auto">
                  {order.items.slice(0, 4).map((item, i) => (
                    <div key={i} className="flex items-center gap-2 shrink-0 text-xs text-cream/60">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-10 h-10 object-cover bg-border"
                        />
                      )}
                      <span>
                        {item.productName}
                        {item.size && ` · ${item.size}`}
                        {item.quantity > 1 && ` x${item.quantity}`}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <span className="text-xs text-muted self-center">
                      +{order.items.length - 4} más
                    </span>
                  )}
                </div>
                {order.trackingNumber && (
                  <p className="mt-3 text-xs text-muted">
                    Seguimiento: <span className="text-cream/70">{order.trackingNumber}</span>
                  </p>
                )}
              </Link>
            )
          })}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-4 py-2 text-sm font-crimson text-cream/60 border border-border hover:border-gold/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <span className="px-4 py-2 text-sm font-crimson text-muted">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-4 py-2 text-sm font-crimson text-cream/60 border border-border hover:border-gold/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
