import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { resend, FROM_EMAIL } from "@/lib/resend"
import Stripe from "stripe"

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "Sin firma" }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch {
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 })
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object as Stripe.PaymentIntent
    const orderNumber = paymentIntent.metadata.orderNumber

    if (!orderNumber) {
      return NextResponse.json({ error: "Sin orderNumber" }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    })

    if (!order || order.status !== "pending") {
      return NextResponse.json({ received: true })
    }

    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          })
        }
      }

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "paid",
          stripeChargeId: paymentIntent.latest_charge as string | null,
        },
      })
    })

    const customerEmail = order.guestEmail || (
      order.customerId
        ? (await prisma.customer.findUnique({ where: { id: order.customerId } }))?.email
        : null
    )

    if (customerEmail) {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: customerEmail,
        subject: `Tu pedido 70v7 #${orderNumber} ha sido confirmado`,
        html: `
          <h1>¡Gracias por tu pedido!</h1>
          <p>Tu pedido <strong>#${orderNumber}</strong> ha sido confirmado.</p>
          <p>Total: ${Number(order.total).toFixed(2)} €</p>
          <p>Te avisaremos cuando lo enviemos.</p>
        `,
      })
    }
  }

  return NextResponse.json({ received: true })
}
