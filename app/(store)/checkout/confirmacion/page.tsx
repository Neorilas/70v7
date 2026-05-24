export const dynamic = "force-dynamic"

import type { Metadata } from "next"
import Link from "next/link"
import { prisma } from "@/lib/db"
import { formatPrice } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Pedido confirmado",
}

interface Props {
  searchParams: Promise<{ order?: string }>
}

export default async function ConfirmacionPage({ searchParams }: Props) {
  const params = await searchParams
  const orderNumber = params.order

  if (!orderNumber) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-muted">No se encontro el pedido.</p>
        <Link href="/tienda" className="text-gold hover:text-gold-muted text-sm mt-4 inline-block">
          Volver a la tienda
        </Link>
      </div>
    )
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  })

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-muted">Pedido no encontrado.</p>
        <Link href="/tienda" className="text-gold hover:text-gold-muted text-sm mt-4 inline-block">
          Volver a la tienda
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="w-16 h-16 mx-auto mb-4 border-2 border-gold rounded-full flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gold">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-2">
          Pedido confirmado
        </h1>
        <p className="text-muted">
          Gracias por tu compra. Te hemos enviado un email con los detalles.
        </p>
      </div>

      <div className="bg-surface border border-border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-cinzel tracking-widest uppercase text-muted">Numero de pedido</span>
          <span className="font-mono text-gold font-bold">{order.orderNumber}</span>
        </div>

        <div className="border-t border-border pt-4 space-y-2">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-cream/80">
                {item.productName}
                {(item.size || item.color) && (
                  <span className="text-muted ml-1">
                    ({[item.size, item.color].filter(Boolean).join(", ")})
                  </span>
                )}
                <span className="text-muted"> x{item.quantity}</span>
              </span>
              <span className="font-mono text-cream">{formatPrice(Number(item.lineTotal))}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-4 pt-4 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span className="font-mono text-cream">{formatPrice(Number(order.subtotal))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Envio</span>
            <span className="font-mono text-cream">
              {Number(order.shippingCost) === 0 ? "Gratis" : formatPrice(Number(order.shippingCost))}
            </span>
          </div>
          <div className="flex justify-between text-base font-semibold border-t border-border pt-2 mt-2">
            <span className="font-cinzel tracking-wider text-cream">Total</span>
            <span className="font-mono text-gold">{formatPrice(Number(order.total))}</span>
          </div>
        </div>
      </div>

      <div className="bg-surface border border-border p-6 mb-8">
        <h3 className="text-xs font-cinzel tracking-widest uppercase text-muted mb-3">Direccion de envio</h3>
        <p className="text-sm text-cream/80 leading-relaxed">
          {order.shippingName}<br />
          {order.shippingAddress1}<br />
          {order.shippingAddress2 && <>{order.shippingAddress2}<br /></>}
          {order.shippingPostalCode} {order.shippingCity}
          {order.shippingProvince && `, ${order.shippingProvince}`}<br />
          {order.shippingPhone && <>{order.shippingPhone}<br /></>}
        </p>
      </div>

      <div className="text-center">
        <Link
          href="/tienda"
          className="inline-block bg-gold text-bg px-8 py-3.5 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold-muted transition-colors"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  )
}
