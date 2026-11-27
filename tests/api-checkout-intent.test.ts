import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { auth } from "@/lib/auth"
import { createRequest } from "./helpers/request"

const validBody = {
  items: [{ variantId: 1, quantity: 2 }],
  shipping: {
    name: "Juan Pérez",
    addressLine1: "Calle Mayor 1",
    city: "Madrid",
    postalCode: "28001",
  },
  email: "juan@test.com",
}

describe("POST /api/checkout/intent", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(null)

    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      {
        id: 1,
        stock: 10,
        size: "M",
        color: "Negro",
        product: { id: 10, name: "Camiseta", price: 29.99, active: true },
      },
    ] as never)

    vi.mocked(prisma.storeSetting.findMany).mockResolvedValue([
      { keyName: "shipping_price", value: "4.99" },
      { keyName: "free_shipping_threshold", value: "60" },
    ] as never)

    vi.mocked(prisma.order.create).mockResolvedValue({ id: 1 } as never)
    vi.mocked(prisma.order.update).mockResolvedValue({} as never)

    vi.mocked(stripe.paymentIntents.create).mockResolvedValue({
      id: "pi_test_123",
      client_secret: "pi_test_123_secret",
    } as never)
  })

  it("crea PaymentIntent y orden para invitado", async () => {
    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: validBody,
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.clientSecret).toBe("pi_test_123_secret")
    expect(data.orderNumber).toMatch(/^70V7-/)
    expect(prisma.order.create).toHaveBeenCalled()
    expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
      expect.objectContaining({ currency: "eur" })
    )
  })

  it("calcula envío gratis sobre umbral", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      {
        id: 1,
        stock: 10,
        size: "M",
        color: "Negro",
        product: { id: 10, name: "Camiseta", price: 35, active: true },
      },
    ] as never)

    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: validBody,
    })
    await POST(req)

    expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 7000 })
    )
  })

  it("cobra envío bajo umbral", async () => {
    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: validBody,
    })
    await POST(req)

    expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
      expect.objectContaining({ amount: Math.round((29.99 * 2 + 4.99) * 100) })
    )
  })

  it("rechaza CP de Canarias (35xxx)", async () => {
    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: { ...validBody, shipping: { ...validBody.shipping, postalCode: "35001" } },
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain("Península")
  })

  it("rechaza CP de Canarias (38xxx)", async () => {
    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: { ...validBody, shipping: { ...validBody.shipping, postalCode: "38010" } },
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
  })

  it("rechaza si stock insuficiente", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      {
        id: 1,
        stock: 1,
        size: "M",
        color: "Negro",
        product: { id: 10, name: "Camiseta", price: 29.99, active: true },
      },
    ] as never)

    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: validBody,
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain("Stock insuficiente")
  })

  it("rechaza body inválido", async () => {
    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: { invalid: true },
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
  })

  it("asocia customerId si hay sesión", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "5", role: "customer", email: "juan@test.com" },
    } as never)

    const { POST } = await import("@/app/api/checkout/intent/route")
    const req = createRequest("/api/checkout/intent", {
      method: "POST",
      body: validBody,
    })
    await POST(req)

    expect(prisma.order.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ customerId: 5, guestEmail: null }),
      })
    )
  })
})
