import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { createRequest } from "./helpers/request"

describe("POST /api/cart/validate", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("valida items con stock suficiente", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      { id: 1, stock: 10, product: { name: "Test", slug: "test", active: true } },
    ] as never)

    const { POST } = await import("@/app/api/cart/validate/route")
    const req = createRequest("/api/cart/validate", {
      method: "POST",
      body: { items: [{ variantId: 1, quantity: 2 }] },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.valid).toBe(true)
    expect(data.items[0].available).toBe(true)
  })

  it("rechaza si stock insuficiente", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      { id: 1, stock: 1, product: { name: "Test", slug: "test", active: true } },
    ] as never)

    const { POST } = await import("@/app/api/cart/validate/route")
    const req = createRequest("/api/cart/validate", {
      method: "POST",
      body: { items: [{ variantId: 1, quantity: 5 }] },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.valid).toBe(false)
    expect(data.items[0].available).toBe(false)
    expect(data.items[0].stockAvailable).toBe(1)
  })

  it("rechaza si producto inactivo", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      { id: 1, stock: 10, product: { name: "Test", slug: "test", active: false } },
    ] as never)

    const { POST } = await import("@/app/api/cart/validate/route")
    const req = createRequest("/api/cart/validate", {
      method: "POST",
      body: { items: [{ variantId: 1, quantity: 1 }] },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.valid).toBe(false)
    expect(data.items[0].reason).toBe("Producto no disponible")
  })

  it("rechaza si variante no existe", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([] as never)

    const { POST } = await import("@/app/api/cart/validate/route")
    const req = createRequest("/api/cart/validate", {
      method: "POST",
      body: { items: [{ variantId: 999, quantity: 1 }] },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.valid).toBe(false)
  })

  it("rechaza si agotado (stock 0)", async () => {
    vi.mocked(prisma.productVariant.findMany).mockResolvedValue([
      { id: 1, stock: 0, product: { name: "Test", slug: "test", active: true } },
    ] as never)

    const { POST } = await import("@/app/api/cart/validate/route")
    const req = createRequest("/api/cart/validate", {
      method: "POST",
      body: { items: [{ variantId: 1, quantity: 1 }] },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.items[0].reason).toBe("Agotado")
  })

  it("devuelve 400 con body inválido", async () => {
    const { POST } = await import("@/app/api/cart/validate/route")
    const req = createRequest("/api/cart/validate", {
      method: "POST",
      body: { invalid: true },
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
  })
})
