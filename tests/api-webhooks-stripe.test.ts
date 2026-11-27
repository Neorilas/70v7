import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { resend } from "@/lib/resend"
import { createRequest } from "./helpers/request"

const mockOrder = {
  id: 1,
  orderNumber: "70V7-2611-ABC123",
  status: "pending",
  customerId: null,
  guestEmail: "juan@test.com",
  subtotal: 59.98,
  shippingCost: 4.99,
  total: 64.97,
  shippingName: "Juan",
  shippingCity: "Madrid",
  items: [{ id: 1, variantId: 1, quantity: 2, unitPrice: 29.99, productName: "Camiseta" }],
}

describe("POST /api/webhooks/stripe", () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(stripe.webhooks.constructEvent).mockReturnValue({
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_test",
          metadata: { orderNumber: "70V7-2611-ABC123" },
          latest_charge: "ch_test",
        },
      },
    } as never)

    vi.mocked(prisma.order.findUnique).mockResolvedValue(mockOrder as never)
    vi.mocked(resend.emails.send).mockResolvedValue({ id: "email_1" } as never)
  })

  it("procesa payment_intent.succeeded", async () => {
    const { POST } = await import("@/app/api/webhooks/stripe/route")
    const req = createRequest("/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": "sig_test" },
    })
    Object.defineProperty(req, "text", {
      value: () => Promise.resolve("raw_body"),
    })

    const res = await POST(req)
    const data = await res.json()

    expect(data.received).toBe(true)
    expect(prisma.$transaction).toHaveBeenCalled()
  })

  it("envía email de confirmación a invitado", async () => {
    vi.mocked(prisma.order.findUnique)
      .mockResolvedValueOnce(mockOrder as never)
      .mockResolvedValueOnce({
        ...mockOrder,
        items: [{ ...mockOrder.items[0], product: { name: "Camiseta" }, variant: { size: "M", color: "Negro" } }],
      } as never)

    const { POST } = await import("@/app/api/webhooks/stripe/route")
    const req = createRequest("/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": "sig_test" },
    })
    Object.defineProperty(req, "text", {
      value: () => Promise.resolve("raw_body"),
    })

    await POST(req)

    expect(resend.emails.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "juan@test.com",
        subject: expect.stringContaining("70V7-2611-ABC123"),
      })
    )
  })

  it("devuelve 400 sin stripe-signature", async () => {
    const { POST } = await import("@/app/api/webhooks/stripe/route")
    const req = createRequest("/api/webhooks/stripe", {
      method: "POST",
    })
    Object.defineProperty(req, "text", {
      value: () => Promise.resolve("raw_body"),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it("devuelve 400 con firma inválida", async () => {
    vi.mocked(stripe.webhooks.constructEvent).mockImplementation(() => {
      throw new Error("Invalid signature")
    })

    const { POST } = await import("@/app/api/webhooks/stripe/route")
    const req = createRequest("/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": "invalid" },
    })
    Object.defineProperty(req, "text", {
      value: () => Promise.resolve("raw_body"),
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it("ignora pedido ya procesado", async () => {
    vi.mocked(prisma.order.findUnique).mockResolvedValue({
      ...mockOrder,
      status: "paid",
    } as never)

    const { POST } = await import("@/app/api/webhooks/stripe/route")
    const req = createRequest("/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": "sig_test" },
    })
    Object.defineProperty(req, "text", {
      value: () => Promise.resolve("raw_body"),
    })

    const res = await POST(req)
    const data = await res.json()

    expect(data.received).toBe(true)
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })
})
