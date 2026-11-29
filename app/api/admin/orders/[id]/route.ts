import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { resend, FROM_EMAIL } from "@/lib/resend"
import { render } from "@react-email/components"
import OrderShipped from "@/emails/OrderShipped"
import OrderProcessing from "@/emails/OrderProcessing"
import { z } from "zod"

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id: parseInt(id) },
    include: {
      customer: { select: { email: true, name: true, phone: true } },
      items: {
        include: {
          product: { select: { slug: true } },
          variant: { select: { size: true, color: true } },
        },
      },
    },
  })

  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
  }

  return NextResponse.json({
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discountAmount: Number(order.discountAmount),
    total: Number(order.total),
    items: order.items.map((i) => ({
      ...i,
      unitPrice: Number(i.unitPrice),
      lineTotal: Number(i.lineTotal),
    })),
    email: order.customer?.email || order.guestEmail,
  })
}

const updateSchema = z.object({
  status: z.enum(["pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"]).optional(),
  trackingNumber: z.string().optional().nullable(),
  trackingUrl: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
})

export async function PATCH(request: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const orderId = parseInt(id)
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.status === "shipped") {
    data.shippedAt = new Date()
  }
  if (parsed.data.status === "delivered") {
    data.deliveredAt = new Date()
  }

  const order = await prisma.order.update({
    where: { id: orderId },
    data,
    include: {
      customer: { select: { email: true } },
      items: true,
    },
  })

  const email = order.customer?.email || order.guestEmail

  if (parsed.data.status === "processing" && email) {
    const html = await render(
      OrderProcessing({ orderNumber: order.orderNumber })
    )
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `Estamos preparando tu pedido #${order.orderNumber}`,
      html,
    })
  }

  if (parsed.data.status === "shipped" && email) {
    const html = await render(
      OrderShipped({
        orderNumber: order.orderNumber,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
      })
    )
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `¡Tu pedido está en camino! #${order.orderNumber}`,
      html,
    })
  }

  return NextResponse.json({
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    total: Number(order.total),
  })
}
