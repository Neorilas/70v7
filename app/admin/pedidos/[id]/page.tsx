"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"

const STATUS_OPTIONS = [
  { value: "pending", label: "Pendiente" },
  { value: "paid", label: "Pagado" },
  { value: "processing", label: "En proceso" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregado" },
  { value: "cancelled", label: "Cancelado" },
  { value: "refunded", label: "Reembolsado" },
]

interface OrderItem {
  id: number
  productName: string
  size: string | null
  color: string | null
  quantity: number
  unitPrice: number
  lineTotal: number
  product: { slug: string } | null
}

interface OrderDetail {
  id: number
  orderNumber: string
  status: string
  email: string | null
  shippingName: string
  shippingAddress1: string
  shippingAddress2: string | null
  shippingCity: string
  shippingProvince: string | null
  shippingPostalCode: string
  shippingCountry: string
  shippingPhone: string | null
  subtotal: number
  shippingCost: number
  discountAmount: number
  total: number
  trackingNumber: string | null
  trackingUrl: string | null
  notes: string | null
  stripePaymentIntent: string | null
  createdAt: string
  shippedAt: string | null
  deliveredAt: string | null
  items: OrderItem[]
  customer: { email: string; name: string | null; phone: string | null } | null
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState("")
  const [trackingNumber, setTrackingNumber] = useState("")
  const [trackingUrl, setTrackingUrl] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    fetch(`/api/admin/orders/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setOrder(data)
        setStatus(data.status)
        setTrackingNumber(data.trackingNumber || "")
        setTrackingUrl(data.trackingUrl || "")
        setNotes(data.notes || "")
        setLoading(false)
      })
  }, [params.id])

  async function handleSave() {
    setSaving(true)
    const res = await fetch(`/api/admin/orders/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingNumber: trackingNumber || null, trackingUrl: trackingUrl || null, notes: notes || null }),
    })
    if (res.ok) {
      const updated = await res.json()
      setOrder((prev) => (prev ? { ...prev, ...updated } : prev))
    }
    setSaving(false)
  }

  if (loading) {
    return <p className="text-muted font-crimson">Cargando pedido...</p>
  }

  if (!order) {
    return <p className="text-crimson font-crimson">Pedido no encontrado</p>
  }

  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.back()}
          className="text-muted hover:text-cream transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
        </button>
        <h1 className="font-cinzel text-2xl font-bold text-cream">
          Pedido <span className="font-mono text-gold">{order.orderNumber}</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Order items + shipping */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-surface border border-border">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
                Artículos ({order.items.length})
              </h2>
            </div>
            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-crimson text-cream">{item.productName}</p>
                    <p className="text-xs text-muted font-crimson">
                      {[item.size, item.color].filter(Boolean).join(" / ")} — x{item.quantity}
                    </p>
                  </div>
                  <p className="font-mono text-cream">{formatPrice(item.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 border-t border-border space-y-1 text-sm font-crimson">
              <div className="flex justify-between text-cream/60">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-cream/60">
                <span>Envío</span>
                <span className="font-mono">{formatPrice(order.shippingCost)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Descuento</span>
                  <span className="font-mono">-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-cream font-bold pt-2 border-t border-border">
                <span>Total</span>
                <span className="font-mono text-gold">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div className="bg-surface border border-border p-5">
            <h2 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider mb-3">
              Dirección de envío
            </h2>
            <div className="text-sm font-crimson text-cream/80 space-y-1">
              <p className="font-semibold text-cream">{order.shippingName}</p>
              <p>{order.shippingAddress1}</p>
              {order.shippingAddress2 && <p>{order.shippingAddress2}</p>}
              <p>
                {order.shippingPostalCode} {order.shippingCity}
                {order.shippingProvince && `, ${order.shippingProvince}`}
              </p>
              <p>{order.shippingCountry}</p>
              {order.shippingPhone && <p className="text-muted">Tel: {order.shippingPhone}</p>}
            </div>
          </div>
        </div>

        {/* Right: Status management */}
        <div className="space-y-6">
          {/* Status + tracking */}
          <div className="bg-surface border border-border p-5 space-y-4">
            <h2 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
              Gestionar pedido
            </h2>

            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Nº seguimiento</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="ABC123456789"
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream placeholder:text-muted font-crimson focus:border-gold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">URL seguimiento</label>
              <input
                type="text"
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream placeholder:text-muted font-crimson focus:border-gold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Notas internas</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream placeholder:text-muted font-crimson focus:border-gold focus:outline-none resize-none"
              />
            </div>

            {status === "shipped" && !order.shippedAt && (
              <p className="text-xs text-gold font-crimson">
                Al guardar como &quot;Enviado&quot; se enviará email al cliente automáticamente.
              </p>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-gold text-bg py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>

          {/* Info */}
          <div className="bg-surface border border-border p-5 space-y-3 text-sm font-crimson">
            <h2 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
              Información
            </h2>
            <div className="flex justify-between">
              <span className="text-muted">Email</span>
              <span className="text-cream">{order.email || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Fecha</span>
              <span className="text-cream">
                {new Date(order.createdAt).toLocaleDateString("es-ES", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            {order.stripePaymentIntent && (
              <div className="flex justify-between">
                <span className="text-muted">Stripe PI</span>
                <span className="text-cream/60 font-mono text-xs truncate max-w-[140px]">
                  {order.stripePaymentIntent}
                </span>
              </div>
            )}
            {order.shippedAt && (
              <div className="flex justify-between">
                <span className="text-muted">Enviado</span>
                <span className="text-cream">
                  {new Date(order.shippedAt).toLocaleDateString("es-ES")}
                </span>
              </div>
            )}
            {order.deliveredAt && (
              <div className="flex justify-between">
                <span className="text-muted">Entregado</span>
                <span className="text-cream">
                  {new Date(order.deliveredAt).toLocaleDateString("es-ES")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
