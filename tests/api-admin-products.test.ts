import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createRequest } from "./helpers/request"

const adminSession = { user: { id: "1", email: "admin@test.com", role: "admin" } }

describe("Admin Products API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("GET /api/admin/products", () => {
    beforeEach(() => {
      vi.mocked(prisma.product.findMany).mockResolvedValue([
        {
          id: 1, slug: "test", name: "Test", price: 10, active: true,
          isFeatured: false, collection: { name: "Col" },
          images: [{ url: "/img.jpg" }], variants: [{ stock: 5 }],
        },
      ] as never)
      vi.mocked(prisma.product.count).mockResolvedValue(1)
    })

    it("devuelve productos para admin", async () => {
      const { GET } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products")
      const res = await GET(req)
      const data = await res.json()

      expect(data.products).toHaveLength(1)
      expect(data.products[0].totalStock).toBe(5)
    })

    it("devuelve 401 sin sesión admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products")
      const res = await GET(req)
      expect(res.status).toBe(401)
    })

    it("filtra por búsqueda", async () => {
      const { GET } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products?search=test")
      await GET(req)

      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ name: { contains: "test" } }),
        })
      )
    })
  })

  describe("POST /api/admin/products", () => {
    it("crea producto", async () => {
      vi.mocked(prisma.product.create).mockResolvedValue({ id: 1, slug: "nuevo" } as never)

      const { POST } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products", {
        method: "POST",
        body: { name: "Nuevo", slug: "nuevo", price: 25 },
      })
      const res = await POST(req)

      expect(res.status).toBe(201)
      expect(prisma.product.create).toHaveBeenCalled()
    })

    it("crea producto con campos SEO", async () => {
      vi.mocked(prisma.product.create).mockResolvedValue({ id: 2, slug: "seo-test" } as never)

      const { POST } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products", {
        method: "POST",
        body: {
          name: "SEO Test", slug: "seo-test", price: 20,
          seoTitle: "Título SEO personalizado",
          seoDescription: "Meta descripción optimizada para buscadores.",
        },
      })
      const res = await POST(req)

      expect(res.status).toBe(201)
      expect(prisma.product.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            seoTitle: "Título SEO personalizado",
            seoDescription: "Meta descripción optimizada para buscadores.",
          }),
        })
      )
    })

    it("rechaza seoTitle mayor de 70 caracteres", async () => {
      const { POST } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products", {
        method: "POST",
        body: { name: "X", slug: "x", price: 10, seoTitle: "a".repeat(71) },
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })

    it("rechaza body inválido", async () => {
      const { POST } = await import("@/app/api/admin/products/route")
      const req = createRequest("/api/admin/products", {
        method: "POST",
        body: { invalid: true },
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })
  })

  describe("GET /api/admin/products/[id]", () => {
    it("devuelve detalle de producto", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue({
        id: 1, slug: "test", price: 10, comparePrice: null,
        images: [], variants: [], collection: null,
      } as never)

      const { GET } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1")
      const res = await GET(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.price).toBe(10)
    })

    it("devuelve 404 si no existe", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue(null)

      const { GET } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/999")
      const res = await GET(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })
  })

  describe("PUT /api/admin/products/[id]", () => {
    it("actualiza producto con transacción", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)

      const { PUT } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1", {
        method: "PUT",
        body: { name: "Actualizado", price: 30 },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(200)
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it("actualiza con variantes e imágenes", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)

      const { PUT } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1", {
        method: "PUT",
        body: {
          name: "Con variantes",
          variants: [
            { id: 10, size: "M", color: "Negro", stock: 5 },
            { size: "L", color: "Blanco", stock: 3 },
          ],
          images: [
            { id: 20, url: "/img1.jpg", position: 0, isMain: true },
            { url: "/img2.jpg", position: 1, isMain: false },
          ],
        },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(200)
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it("actualiza campos SEO", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)

      const { PUT } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1", {
        method: "PUT",
        body: {
          seoTitle: "Título SEO",
          seoDescription: "Meta descripción corta.",
        },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(200)
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { PUT } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1", {
        method: "PUT",
        body: { name: "X" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })

    it("rechaza body inválido", async () => {
      const { PUT } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1", {
        method: "PUT",
        body: { price: "no_es_numero" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(400)
    })
  })

  describe("DELETE /api/admin/products/[id]", () => {
    it("elimina producto", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)
      vi.mocked(prisma.product.delete).mockResolvedValue({} as never)

      const { DELETE } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.deleted).toBe(true)
    })

    it("devuelve 404 si producto no existe", async () => {
      vi.mocked(prisma.product.findUnique).mockResolvedValue(null)

      const { DELETE } = await import("@/app/api/admin/products/[id]/route")
      const req = createRequest("/api/admin/products/999")
      const res = await DELETE(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })
  })
})
