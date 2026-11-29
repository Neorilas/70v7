import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { resend } from "@/lib/resend"
import { createRequest } from "./helpers/request"

const adminSession = { user: { id: "1", email: "admin@test.com", role: "admin" } }

const mockOrder = {
  id: 1,
  orderNumber: "70V7-2611-ABC123",
  status: "paid",
  subtotal: 59.98,
  shippingCost: 4.99,
  discountAmount: 0,
  total: 64.97,
  guestEmail: "juan@test.com",
  customer: null,
  _count: { items: 2 },
}

describe("Admin Orders API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("GET /api/admin/orders", () => {
    beforeEach(() => {
      vi.mocked(prisma.order.findMany).mockResolvedValue([mockOrder] as never)
      vi.mocked(prisma.order.count).mockResolvedValue(1)
    })

    it("devuelve lista de pedidos", async () => {
      const { GET } = await import("@/app/api/admin/orders/route")
      const req = createRequest("/api/admin/orders")
      const res = await GET(req)
      const data = await res.json()

      expect(data.orders).toHaveLength(1)
      expect(data.orders[0].email).toBe("juan@test.com")
    })

    it("filtra por estado", async () => {
      const { GET } = await import("@/app/api/admin/orders/route")
      const req = createRequest("/api/admin/orders?status=paid")
      await GET(req)

      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: "paid" }),
        })
      )
    })

    it("busca por múltiples campos", async () => {
      const { GET } = await import("@/app/api/admin/orders/route")
      const req = createRequest("/api/admin/orders?search=test")
      await GET(req)

      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ OR: expect.any(Array) }),
        })
      )
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/orders/route")
      const req = createRequest("/api/admin/orders")
      const res = await GET(req)
      expect(res.status).toBe(401)
    })
  })

  describe("GET /api/admin/orders/[id]", () => {
    it("devuelve detalle del pedido", async () => {
      vi.mocked(prisma.order.findUnique).mockResolvedValue({
        ...mockOrder,
        items: [{ id: 1, unitPrice: 29.99, lineTotal: 59.98, product: null, variant: null }],
      } as never)

      const { GET } = await import("@/app/api/admin/orders/[id]/route")
      const req = createRequest("/api/admin/orders/1")
      const res = await GET(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.orderNumber).toBe("70V7-2611-ABC123")
      expect(data.items[0].unitPrice).toBe(29.99)
    })

    it("devuelve 404 si no existe", async () => {
      vi.mocked(prisma.order.findUnique).mockResolvedValue(null)

      const { GET } = await import("@/app/api/admin/orders/[id]/route")
      const req = createRequest("/api/admin/orders/999")
      const res = await GET(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })
  })

  describe("PATCH /api/admin/orders/[id]", () => {
    it("actualiza estado del pedido", async () => {
      vi.mocked(prisma.order.update).mockResolvedValue({
        ...mockOrder,
        status: "delivered",
        items: [],
      } as never)

      const { PATCH } = await import("@/app/api/admin/orders/[id]/route")
      const req = createRequest("/api/admin/orders/1", {
        method: "PATCH",
        body: { status: "delivered" },
      })
      const res = await PATCH(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.status).toBe("delivered")
    })

    it("envía email al marcar como processing", async () => {
      vi.mocked(prisma.order.update).mockResolvedValue({
        ...mockOrder,
        status: "processing",
        orderNumber: "70V7-2611-ABC123",
        items: [],
      } as never)
      vi.mocked(resend.emails.send).mockResolvedValue({ id: "email_1" } as never)

      const { PATCH } = await import("@/app/api/admin/orders/[id]/route")
      const req = createRequest("/api/admin/orders/1", {
        method: "PATCH",
        body: { status: "processing" },
      })
      await PATCH(req, { params: Promise.resolve({ id: "1" }) })

      expect(resend.emails.send).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "juan@test.com",
          subject: expect.stringContaining("70V7-2611-ABC123"),
        })
      )
    })

    it("envía email al marcar como shipped", async () => {
      vi.mocked(prisma.order.update).mockResolvedValue({
        ...mockOrder,
        status: "shipped",
        orderNumber: "70V7-2611-ABC123",
        trackingNumber: "TRACK123",
        trackingUrl: null,
        items: [],
      } as never)
      vi.mocked(resend.emails.send).mockResolvedValue({ id: "email_1" } as never)

      const { PATCH } = await import("@/app/api/admin/orders/[id]/route")
      const req = createRequest("/api/admin/orders/1", {
        method: "PATCH",
        body: { status: "shipped", trackingNumber: "TRACK123" },
      })
      await PATCH(req, { params: Promise.resolve({ id: "1" }) })

      expect(resend.emails.send).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "juan@test.com",
          subject: expect.stringContaining("70V7-2611-ABC123"),
        })
      )
    })

    it("rechaza body inválido", async () => {
      const { PATCH } = await import("@/app/api/admin/orders/[id]/route")
      const req = createRequest("/api/admin/orders/1", {
        method: "PATCH",
        body: { status: "invalid_status" },
      })
      const res = await PATCH(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(400)
    })
  })
})
