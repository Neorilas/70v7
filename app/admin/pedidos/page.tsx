"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"

const STATUS_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "pending", label: "Pendiente" },
  { value: "paid", label: "Pagado" },
  { value: "processing", label: "En proceso" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregado" },
  { value: "cancelled", label: "Cancelado" },
  { value: "refunded", label: "Reembolsado" },
]

const STATUS_COLORS: Record<string, string> = {
  pending: "text-yellow-400",
  paid: "text-blue-400",
  processing: "text-orange-400",
  shipped: "text-purple-400",
  delivered: "text-green-400",
  cancelled: "text-red-400",
  refunded: "text-muted",
}

interface Order {
  id: number
  orderNumber: string
  status: string
  total: number
  email: string | null
  shippingName: string
  createdAt: string
  _count: { items: number }
}

interface Pagination {
  page: number
  totalPages: number
  total: number
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, totalPages: 1, total: 0 })
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true)
    const params = new URLSearchParams({ page: page.toString(), limit: "20" })
    if (status) params.set("status", status)
    if (search) params.set("search", search)

    const res = await fetch(`/api/admin/orders?${params}`)
    const data = await res.json()
    setOrders(data.orders)
    setPagination(data.pagination)
    setLoading(false)
  }, [status, search])

  useEffect(() => {
    fetchOrders(1)
  }, [fetchOrders])

  return (
    <>
      <h1 className="font-cinzel text-2xl font-bold text-cream mb-6">Pedidos</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-surface border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Buscar por email, nombre o nº pedido..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchOrders(1)}
          className="bg-surface border border-border px-3 py-2 text-sm text-cream placeholder:text-muted font-crimson focus:border-gold focus:outline-none flex-1 min-w-[200px]"
        />

        <button
          onClick={() => fetchOrders(1)}
          className="bg-gold/10 text-gold px-4 py-2 text-sm font-crimson hover:bg-gold/20 transition-colors"
        >
          Buscar
        </button>
      </div>

      <div className="bg-surface border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted font-crimson">
              <th className="px-4 py-3 font-normal">Pedido</th>
              <th className="px-4 py-3 font-normal">Cliente</th>
              <th className="px-4 py-3 font-normal">Estado</th>
              <th className="px-4 py-3 font-normal">Items</th>
              <th className="px-4 py-3 font-normal text-right">Total</th>
              <th className="px-4 py-3 font-normal">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted font-crimson">
                  Cargando...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted font-crimson">
                  No se encontraron pedidos
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-border last:border-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/pedidos/${order.id}`}
                      className="font-mono text-gold hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-crimson text-cream/80">
                    <div>{order.shippingName}</div>
                    <div className="text-xs text-muted">{order.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-mono uppercase ${STATUS_COLORS[order.status] || "text-muted"}`}>
                      {STATUS_OPTIONS.find((s) => s.value === order.status)?.label || order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-cream/60">{order._count.items}</td>
                  <td className="px-4 py-3 text-right font-mono text-cream">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-4 py-3 text-muted font-crimson">
                    {new Date(order.createdAt).toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm font-crimson">
          <span className="text-muted">
            {pagination.total} pedidos — Página {pagination.page} de {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => fetchOrders(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-1 border border-border text-cream disabled:opacity-30 hover:border-gold transition-colors"
            >
              Anterior
            </button>
            <button
              onClick={() => fetchOrders(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-1 border border-border text-cream disabled:opacity-30 hover:border-gold transition-colors"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </>
  )
}
