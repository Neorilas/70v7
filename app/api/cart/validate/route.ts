import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { z } from "zod"

const schema = z.object({
  items: z.array(
    z.object({
      variantId: z.number(),
      quantity: z.number().min(1),
    })
  ),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const { items } = parsed.data

  const variantIds = items.map((i) => i.variantId)
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds }, active: true },
    include: {
      product: { select: { name: true, slug: true, active: true } },
    },
  })

  const results = items.map((item) => {
    const variant = variants.find((v) => v.id === item.variantId)
    if (!variant || !variant.product.active) {
      return { variantId: item.variantId, available: false, reason: "Producto no disponible" }
    }
    if (variant.stock < item.quantity) {
      return {
        variantId: item.variantId,
        available: false,
        reason: variant.stock === 0 ? "Agotado" : `Solo quedan ${variant.stock} unidades`,
        stockAvailable: variant.stock,
      }
    }
    return { variantId: item.variantId, available: true }
  })

  const allAvailable = results.every((r) => r.available)

  return NextResponse.json({ valid: allAvailable, items: results })
}
