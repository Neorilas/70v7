import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")
  const status = searchParams.get("status")
  const search = searchParams.get("search")

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (search) {
    where.OR = [
      { orderNumber: { contains: search } },
      { guestEmail: { contains: search } },
      { shippingName: { contains: search } },
      { customer: { email: { contains: search } } },
    ]
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        customer: { select: { email: true, name: true } },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ])

  const result = orders.map((o) => ({
    ...o,
    subtotal: Number(o.subtotal),
    shippingCost: Number(o.shippingCost),
    discountAmount: Number(o.discountAmount),
    total: Number(o.total),
    email: o.customer?.email || o.guestEmail,
  }))

  return NextResponse.json({
    orders: result,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}
