export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendiente", color: "text-yellow-400" },
  paid: { label: "Pagado", color: "text-blue-400" },
  processing: { label: "En proceso", color: "text-orange-400" },
  shipped: { label: "Enviado", color: "text-purple-400" },
  delivered: { label: "Entregado", color: "text-green-400" },
  cancelled: { label: "Cancelado", color: "text-red-400" },
  refunded: { label: "Reembolsado", color: "text-muted" },
}

async function getMetrics() {
  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfWeek = new Date(startOfDay)
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1)

  const [ordersToday, weeklyOrders, activeProducts, lowStockVariants, recentOrders] =
    await Promise.all([
      prisma.order.count({
        where: { createdAt: { gte: startOfDay } },
      }),
      prisma.order.findMany({
        where: {
          createdAt: { gte: startOfWeek },
          status: { notIn: ["cancelled", "refunded"] },
        },
        select: { total: true },
      }),
      prisma.product.count({ where: { active: true } }),
      prisma.productVariant.count({
        where: { stock: { lt: 5 }, active: true },
      }),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { email: true, name: true } },
          _count: { select: { items: true } },
        },
      }),
    ])

  const weeklyRevenue = weeklyOrders.reduce((sum, o) => sum + Number(o.total), 0)

  return { ordersToday, weeklyRevenue, activeProducts, lowStockVariants, recentOrders }
}

export default async function AdminDashboard() {
  const { ordersToday, weeklyRevenue, activeProducts, lowStockVariants, recentOrders } =
    await getMetrics()

  const metrics = [
    { label: "Pedidos hoy", value: ordersToday.toString() },
    { label: "Ingresos semana", value: formatPrice(weeklyRevenue) },
    { label: "Productos activos", value: activeProducts.toString() },
    {
      label: "Stock bajo (<5)",
      value: lowStockVariants.toString(),
      alert: lowStockVariants > 0,
    },
  ]

  return (
    <>
      <h1 className="font-cinzel text-2xl font-bold text-cream mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {metrics.map((m) => (
          <div key={m.label} className="bg-surface border border-border p-5">
            <p className="text-sm text-muted font-crimson">{m.label}</p>
            <p
              className={`text-2xl font-mono mt-1 ${
                "alert" in m && m.alert ? "text-crimson" : "text-cream"
              }`}
            >
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-cinzel text-lg font-bold text-cream">Últimos pedidos</h2>
          <Link
            href="/admin/pedidos"
            className="text-sm text-gold hover:text-gold-muted transition-colors font-crimson"
          >
            Ver todos
          </Link>
        </div>

        <div className="bg-surface border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted font-crimson">
                <th className="px-4 py-3 font-normal">Pedido</th>
                <th className="px-4 py-3 font-normal">Cliente</th>
                <th className="px-4 py-3 font-normal">Estado</th>
                <th className="px-4 py-3 font-normal text-right">Total</th>
                <th className="px-4 py-3 font-normal">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted font-crimson">
                    No hay pedidos todavía
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => {
                  const status = STATUS_LABELS[order.status] || {
                    label: order.status,
                    color: "text-muted",
                  }
                  return (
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
                        {order.customer?.name || order.customer?.email || order.guestEmail || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-mono uppercase ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-cream">
                        {formatPrice(Number(order.total))}
                      </td>
                      <td className="px-4 py-3 text-muted font-crimson">
                        {order.createdAt.toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
