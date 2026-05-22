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
