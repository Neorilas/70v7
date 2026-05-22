import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { auth } from "@/lib/auth"
import { generateOrderNumber } from "@/lib/utils"
import { z } from "zod"

const schema = z.object({
  items: z.array(
    z.object({
      variantId: z.number(),
      quantity: z.number().min(1),
    })
  ),
  shipping: z.object({
    name: z.string().min(1),
    addressLine1: z.string().min(1),
    addressLine2: z.string().optional(),
    city: z.string().min(1),
    province: z.string().optional(),
    postalCode: z.string().min(5).max(5),
    phone: z.string().optional(),
  }),
  email: z.string().email(),
})

function isValidShippingPostalCode(cp: string): boolean {
  const prefix = parseInt(cp.substring(0, 2))
  if (prefix < 1 || prefix > 50) return false
  if (prefix === 35 || prefix === 38) return false
  return true
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const { items, shipping, email } = parsed.data

  if (!isValidShippingPostalCode(shipping.postalCode)) {
    return NextResponse.json(
      { error: "Solo realizamos envíos a Península y Baleares" },
      { status: 400 }
    )
  }

  const variantIds = items.map((i) => i.variantId)
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds }, active: true },
    include: {
      product: {
        select: { id: true, name: true, price: true, active: true },
        },
    },
  })

  for (const item of items) {
    const variant = variants.find((v) => v.id === item.variantId)
    if (!variant || !variant.product.active) {
      return NextResponse.json(
        { error: `Producto no disponible` },
        { status: 400 }
      )
    }
    if (variant.stock < item.quantity) {
      return NextResponse.json(
        { error: `Stock insuficiente para ${variant.product.name} (${variant.size || ""} ${variant.color || ""})` },
        { status: 400 }
      )
    }
  }

  const settings = await prisma.storeSetting.findMany({
    where: { keyName: { in: ["shipping_price", "free_shipping_threshold"] } },
  })
  const settingsMap = Object.fromEntries(settings.map((s) => [s.keyName, s.value]))
  const shippingPrice = parseFloat(settingsMap.shipping_price || "4.99")
  const freeThreshold = parseFloat(settingsMap.free_shipping_threshold || "60")

  const subtotal = items.reduce((sum, item) => {
    const variant = variants.find((v) => v.id === item.variantId)!
    return sum + Number(variant.product.price) * item.quantity
  }, 0)

  const shippingCost = subtotal >= freeThreshold ? 0 : shippingPrice
  const total = subtotal + shippingCost

  const session = await auth()
  const customerId = session?.user?.role === "customer" ? parseInt(session.user.id) : null

  const orderNumber = generateOrderNumber()

  const order = await prisma.order.create({
    data: {
      orderNumber,
      customerId,
      guestEmail: customerId ? null : email,
      status: "pending",
      subtotal,
      shippingCost,
      total,
      shippingName: shipping.name,
      shippingAddress1: shipping.addressLine1,
      shippingAddress2: shipping.addressLine2 || null,
      shippingCity: shipping.city,
      shippingProvince: shipping.province || null,
      shippingPostalCode: shipping.postalCode,
      shippingPhone: shipping.phone || null,
      items: {
        create: items.map((item) => {
          const variant = variants.find((v) => v.id === item.variantId)!
          return {
            variantId: variant.id,
            productId: variant.product.id,
            productName: variant.product.name,
            size: variant.size,
            color: variant.color,
            unitPrice: Number(variant.product.price),
            quantity: item.quantity,
            lineTotal: Number(variant.product.price) * item.quantity,
          }
        }),
      },
    },
  })

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(total * 100),
    currency: "eur",
    metadata: { orderNumber },
    receipt_email: email,
  })

  await prisma.order.update({
    where: { id: order.id },
    data: { stripePaymentIntent: paymentIntent.id },
  })

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    orderNumber,
  })
}
