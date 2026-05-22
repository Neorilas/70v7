import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== "customer") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const customerId = parseInt(session.user.id)
  const { searchParams } = request.nextUrl
  const orderId = searchParams.get("id")

  if (orderId) {
    const order = await prisma.order.findFirst({
      where: { id: parseInt(orderId), customerId },
      include: {
        items: {
          include: {
            product: { select: { slug: true, images: { where: { isMain: true }, take: 1 } } },
          },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
    }

    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        subtotal: Number(order.subtotal),
        shippingCost: Number(order.shippingCost),
        discountAmount: Number(order.discountAmount),
        total: Number(order.total),
        items: order.items.map((i) => ({
          productName: i.productName,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
          unitPrice: Number(i.unitPrice),
          lineTotal: Number(i.lineTotal),
          image: i.product?.images[0]?.url || null,
          productSlug: i.product?.slug || null,
        })),
        shippingName: order.shippingName,
        shippingAddress1: order.shippingAddress1,
        shippingAddress2: order.shippingAddress2,
        shippingCity: order.shippingCity,
        shippingProvince: order.shippingProvince,
        shippingPostalCode: order.shippingPostalCode,
        shippingPhone: order.shippingPhone,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
        createdAt: order.createdAt,
      },
    })
  }

  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "10")

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { customerId },
      include: {
        items: {
          include: {
            product: { select: { slug: true, images: { where: { isMain: true }, take: 1 } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where: { customerId } }),
  ])

  const result = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    total: Number(o.total),
    itemCount: o.items.length,
    items: o.items.map((i) => ({
      productName: i.productName,
      size: i.size,
      color: i.color,
      quantity: i.quantity,
      unitPrice: Number(i.unitPrice),
      lineTotal: Number(i.lineTotal),
      image: i.product?.images[0]?.url || null,
      productSlug: i.product?.slug || null,
    })),
    trackingNumber: o.trackingNumber,
    trackingUrl: o.trackingUrl,
    createdAt: o.createdAt,
  }))

  return NextResponse.json({
    orders: result,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}
