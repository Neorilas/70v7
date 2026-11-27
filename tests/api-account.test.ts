import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import bcrypt from "bcryptjs"
import { createRequest } from "./helpers/request"

const customerSession = { user: { id: "5", email: "cliente@test.com", role: "customer" } }

describe("Account Orders API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(customerSession as never)
  })

  describe("GET /api/account/orders (lista)", () => {
    it("devuelve pedidos del cliente", async () => {
      vi.mocked(prisma.order.findMany).mockResolvedValue([
        {
          id: 1, orderNumber: "70V7-2611-X", status: "paid", total: 50,
          items: [{ productName: "Test", unitPrice: 25, lineTotal: 50, product: null }],
          trackingNumber: null, trackingUrl: null, createdAt: new Date(),
        },
      ] as never)
      vi.mocked(prisma.order.count).mockResolvedValue(1)

      const { GET } = await import("@/app/api/account/orders/route")
      const req = createRequest("/api/account/orders")
      const res = await GET(req)
      const data = await res.json()

      expect(data.orders).toHaveLength(1)
      expect(data.orders[0].total).toBe(50)
    })

    it("devuelve 401 sin sesión customer", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { GET } = await import("@/app/api/account/orders/route")
      const req = createRequest("/api/account/orders")
      const res = await GET(req)
      expect(res.status).toBe(401)
    })
  })

  describe("GET /api/account/orders?id=N (detalle)", () => {
    it("devuelve detalle del pedido", async () => {
      vi.mocked(prisma.order.findFirst).mockResolvedValue({
        id: 1, orderNumber: "70V7-2611-X", status: "paid",
        subtotal: 50, shippingCost: 5, discountAmount: 0, total: 55,
        items: [{ productName: "Test", size: "M", color: "Negro", quantity: 2, unitPrice: 25, lineTotal: 50, product: null }],
        shippingName: "Juan", shippingAddress1: "Calle 1", shippingAddress2: null,
        shippingCity: "Madrid", shippingProvince: null, shippingPostalCode: "28001",
        shippingPhone: null, trackingNumber: null, trackingUrl: null, createdAt: new Date(),
      } as never)

      const { GET } = await import("@/app/api/account/orders/route")
      const req = createRequest("/api/account/orders?id=1")
      const res = await GET(req)
      const data = await res.json()

      expect(data.order.orderNumber).toBe("70V7-2611-X")
      expect(data.order.total).toBe(55)
    })

    it("devuelve 404 si pedido no es del cliente", async () => {
      vi.mocked(prisma.order.findFirst).mockResolvedValue(null)

      const { GET } = await import("@/app/api/account/orders/route")
      const req = createRequest("/api/account/orders?id=999")
      const res = await GET(req)
      expect(res.status).toBe(404)
    })
  })
})

describe("Account Profile API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(customerSession as never)
  })

  describe("GET /api/account/profile", () => {
    it("devuelve perfil con direcciones", async () => {
      vi.mocked(prisma.customer.findUnique).mockResolvedValue({
        id: 5, email: "cliente@test.com", name: "Cliente", phone: null,
        addresses: [{ id: 1, name: "Casa", addressLine1: "Calle 1", city: "Madrid", postalCode: "28001" }],
      } as never)

      const { GET } = await import("@/app/api/account/profile/route")
      const res = await GET()
      const data = await res.json()

      expect(data.email).toBe("cliente@test.com")
      expect(data.addresses).toHaveLength(1)
    })

    it("devuelve 401 sin sesión", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { GET } = await import("@/app/api/account/profile/route")
      const res = await GET()
      expect(res.status).toBe(401)
    })
  })

  describe("PUT /api/account/profile", () => {
    it("actualiza nombre y teléfono", async () => {
      vi.mocked(prisma.customer.findUnique).mockResolvedValue({
        id: 5, email: "cliente@test.com", name: "Nuevo", phone: "612345678",
        addresses: [],
      } as never)

      const { PUT } = await import("@/app/api/account/profile/route")
      const req = createRequest("/api/account/profile", {
        method: "PUT",
        body: { name: "Nuevo", phone: "612345678" },
      })
      const res = await PUT(req)
      const data = await res.json()

      expect(data.name).toBe("Nuevo")
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it("cambia contraseña verificando la actual", async () => {
      vi.mocked(prisma.customer.findUnique)
        .mockResolvedValueOnce({ id: 5, passwordHash: "$2a$12$old" } as never)
        .mockResolvedValueOnce({
          id: 5, email: "test@test.com", name: "Test", phone: null, addresses: [],
        } as never)
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never)

      const { PUT } = await import("@/app/api/account/profile/route")
      const req = createRequest("/api/account/profile", {
        method: "PUT",
        body: { currentPassword: "oldpass", newPassword: "newpass12" },
      })
      const res = await PUT(req)

      expect(res.status).toBe(200)
      expect(bcrypt.compare).toHaveBeenCalledWith("oldpass", "$2a$12$old")
      expect(bcrypt.hash).toHaveBeenCalledWith("newpass12", 12)
    })

    it("rechaza cambio sin contraseña actual", async () => {
      const { PUT } = await import("@/app/api/account/profile/route")
      const req = createRequest("/api/account/profile", {
        method: "PUT",
        body: { newPassword: "newpass12" },
      })
      const res = await PUT(req)
      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toContain("contraseña actual")
    })

    it("rechaza contraseña actual incorrecta", async () => {
      vi.mocked(prisma.customer.findUnique).mockResolvedValue({
        id: 5, passwordHash: "$2a$12$old",
      } as never)
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never)

      const { PUT } = await import("@/app/api/account/profile/route")
      const req = createRequest("/api/account/profile", {
        method: "PUT",
        body: { currentPassword: "wrongpass", newPassword: "newpass12" },
      })
      const res = await PUT(req)
      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toContain("incorrecta")
    })

    it("actualiza direcciones (crear y mantener)", async () => {
      vi.mocked(prisma.customer.findUnique).mockResolvedValue({
        id: 5, email: "test@test.com", name: "Test", phone: null,
        addresses: [{ id: 1, name: "Casa" }],
      } as never)

      const { PUT } = await import("@/app/api/account/profile/route")
      const req = createRequest("/api/account/profile", {
        method: "PUT",
        body: {
          addresses: [
            { id: 1, name: "Casa", addressLine1: "Calle 1", city: "Madrid", postalCode: "28001" },
            { name: "Trabajo", addressLine1: "Calle 2", city: "Barcelona", postalCode: "08001" },
          ],
        },
      })
      const res = await PUT(req)

      expect(res.status).toBe(200)
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it("devuelve 401 sin sesión", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { PUT } = await import("@/app/api/account/profile/route")
      const req = createRequest("/api/account/profile", {
        method: "PUT",
        body: { name: "Test" },
      })
      const res = await PUT(req)
      expect(res.status).toBe(401)
    })
  })
})
