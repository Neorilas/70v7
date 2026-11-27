import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createRequest } from "./helpers/request"

const adminSession = { user: { id: "1", email: "admin@test.com", role: "admin" } }

vi.mock("fs/promises", () => ({
  writeFile: vi.fn().mockResolvedValue(undefined),
  mkdir: vi.fn().mockResolvedValue(undefined),
}))

describe("Admin Heroes API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("GET /api/admin/heroes", () => {
    it("devuelve lista de heroes", async () => {
      vi.mocked(prisma.hero.findMany).mockResolvedValue([
        { id: 1, title: "Hero 1", sortOrder: 0 },
      ] as never)

      const { GET } = await import("@/app/api/admin/heroes/route")
      const res = await GET()
      const data = await res.json()

      expect(data).toHaveLength(1)
      expect(data[0].title).toBe("Hero 1")
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/heroes/route")
      const res = await GET()
      expect(res.status).toBe(401)
    })
  })

  describe("POST /api/admin/heroes", () => {
    it("crea hero", async () => {
      vi.mocked(prisma.hero.create).mockResolvedValue({ id: 1, title: "Nuevo" } as never)

      const { POST } = await import("@/app/api/admin/heroes/route")
      const req = createRequest("/api/admin/heroes", {
        method: "POST",
        body: { title: "Nuevo", ctaText: "Comprar" },
      })
      const res = await POST(req)
      expect(res.status).toBe(201)
    })
  })

  describe("POST /api/admin/heroes (auth)", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { POST } = await import("@/app/api/admin/heroes/route")
      const req = createRequest("/api/admin/heroes", { method: "POST", body: { title: "X" } })
      const res = await POST(req)
      expect(res.status).toBe(401)
    })
  })

  describe("PUT /api/admin/heroes (reorder)", () => {
    it("reordena heroes", async () => {
      const { PUT } = await import("@/app/api/admin/heroes/route")
      const req = createRequest("/api/admin/heroes", {
        method: "PUT",
        body: { orderedIds: [3, 1, 2] },
      })
      const res = await PUT(req)
      const data = await res.json()

      expect(data.reordered).toBe(true)
      expect(prisma.$transaction).toHaveBeenCalled()
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { PUT } = await import("@/app/api/admin/heroes/route")
      const req = createRequest("/api/admin/heroes", { method: "PUT", body: { orderedIds: [1] } })
      const res = await PUT(req)
      expect(res.status).toBe(401)
    })
  })

  describe("PUT /api/admin/heroes/[id]", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { PUT } = await import("@/app/api/admin/heroes/[id]/route")
      const req = createRequest("/api/admin/heroes/1", { method: "PUT", body: { title: "X" } })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })

    it("actualiza hero", async () => {
      vi.mocked(prisma.hero.update).mockResolvedValue({ id: 1, title: "Editado" } as never)

      const { PUT } = await import("@/app/api/admin/heroes/[id]/route")
      const req = createRequest("/api/admin/heroes/1", {
        method: "PUT",
        body: { title: "Editado" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.title).toBe("Editado")
    })
  })

  describe("DELETE /api/admin/heroes/[id]", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { DELETE } = await import("@/app/api/admin/heroes/[id]/route")
      const req = createRequest("/api/admin/heroes/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })

    it("elimina hero", async () => {
      vi.mocked(prisma.hero.delete).mockResolvedValue({} as never)

      const { DELETE } = await import("@/app/api/admin/heroes/[id]/route")
      const req = createRequest("/api/admin/heroes/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.deleted).toBe(true)
    })
  })
})

describe("Admin Collections API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("GET /api/admin/collections", () => {
    it("devuelve colecciones con conteo", async () => {
      vi.mocked(prisma.collection.findMany).mockResolvedValue([
        { id: 1, name: "Test", _count: { products: 3 } },
      ] as never)

      const { GET } = await import("@/app/api/admin/collections/route")
      const res = await GET()
      const data = await res.json()

      expect(data[0]._count.products).toBe(3)
    })
  })

  describe("GET /api/admin/collections (auth)", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/collections/route")
      const res = await GET()
      expect(res.status).toBe(401)
    })
  })

  describe("POST /api/admin/collections", () => {
    it("crea colección", async () => {
      vi.mocked(prisma.collection.create).mockResolvedValue({ id: 1 } as never)

      const { POST } = await import("@/app/api/admin/collections/route")
      const req = createRequest("/api/admin/collections", {
        method: "POST",
        body: { name: "Nueva", slug: "nueva" },
      })
      const res = await POST(req)
      expect(res.status).toBe(201)
    })

    it("rechaza sin campos requeridos", async () => {
      const { POST } = await import("@/app/api/admin/collections/route")
      const req = createRequest("/api/admin/collections", {
        method: "POST",
        body: { description: "sin name ni slug" },
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })
  })

  describe("POST /api/admin/collections (auth)", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { POST } = await import("@/app/api/admin/collections/route")
      const req = createRequest("/api/admin/collections", { method: "POST", body: { name: "X", slug: "x" } })
      const res = await POST(req)
      expect(res.status).toBe(401)
    })
  })

  describe("PUT /api/admin/collections/[id]", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { PUT } = await import("@/app/api/admin/collections/[id]/route")
      const req = createRequest("/api/admin/collections/1", { method: "PUT", body: { name: "X" } })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })

    it("actualiza colección", async () => {
      vi.mocked(prisma.collection.update).mockResolvedValue({
        id: 1, slug: "edit",
      } as never)

      const { PUT } = await import("@/app/api/admin/collections/[id]/route")
      const req = createRequest("/api/admin/collections/1", {
        method: "PUT",
        body: { name: "Editada" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(200)
    })
  })

  describe("DELETE /api/admin/collections/[id]", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { DELETE } = await import("@/app/api/admin/collections/[id]/route")
      const req = createRequest("/api/admin/collections/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })

    it("elimina colección sin productos", async () => {
      vi.mocked(prisma.collection.findUnique).mockResolvedValue({
        id: 1, slug: "vacia", _count: { products: 0 },
      } as never)
      vi.mocked(prisma.collection.delete).mockResolvedValue({} as never)

      const { DELETE } = await import("@/app/api/admin/collections/[id]/route")
      const req = createRequest("/api/admin/collections/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.deleted).toBe(true)
    })

    it("impide eliminar colección con productos", async () => {
      vi.mocked(prisma.collection.findUnique).mockResolvedValue({
        id: 1, slug: "con-prod", _count: { products: 5 },
      } as never)

      const { DELETE } = await import("@/app/api/admin/collections/[id]/route")
      const req = createRequest("/api/admin/collections/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toContain("productos asociados")
    })

    it("devuelve 404 si no existe", async () => {
      vi.mocked(prisma.collection.findUnique).mockResolvedValue(null)

      const { DELETE } = await import("@/app/api/admin/collections/[id]/route")
      const req = createRequest("/api/admin/collections/999")
      const res = await DELETE(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })
  })
})

describe("Admin Settings API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("GET /api/admin/settings (auth)", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/settings/route")
      const res = await GET()
      expect(res.status).toBe(401)
    })
  })

  describe("GET /api/admin/settings", () => {
    it("devuelve configuración como mapa clave-valor", async () => {
      vi.mocked(prisma.storeSetting.findMany).mockResolvedValue([
        { keyName: "shipping_price", value: "4.99" },
        { keyName: "free_shipping_threshold", value: "60" },
      ] as never)

      const { GET } = await import("@/app/api/admin/settings/route")
      const res = await GET()
      const data = await res.json()

      expect(data.shipping_price).toBe("4.99")
      expect(data.free_shipping_threshold).toBe("60")
    })
  })

  describe("PUT /api/admin/settings (auth)", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { PUT } = await import("@/app/api/admin/settings/route")
      const req = createRequest("/api/admin/settings", { method: "PUT", body: { key: "val" } })
      const res = await PUT(req)
      expect(res.status).toBe(401)
    })
  })

  describe("PUT /api/admin/settings", () => {
    it("actualiza configuración con upsert", async () => {
      vi.mocked(prisma.storeSetting.findMany).mockResolvedValue([
        { keyName: "shipping_price", value: "5.99" },
      ] as never)

      const { PUT } = await import("@/app/api/admin/settings/route")
      const req = createRequest("/api/admin/settings", {
        method: "PUT",
        body: { shipping_price: "5.99" },
      })
      const res = await PUT(req)

      expect(res.status).toBe(200)
      expect(prisma.$transaction).toHaveBeenCalled()
    })
  })
})

describe("Admin Upload API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("POST /api/admin/upload", () => {
    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { POST } = await import("@/app/api/admin/upload/route")
      const formData = new FormData()
      const req = createRequest("/api/admin/upload", { method: "POST" })
      Object.defineProperty(req, "formData", {
        value: () => Promise.resolve(formData),
      })

      const res = await POST(req)
      expect(res.status).toBe(401)
    })

    it("rechaza sin archivos ni slug", async () => {
      const { POST } = await import("@/app/api/admin/upload/route")
      const formData = new FormData()
      const req = createRequest("/api/admin/upload", { method: "POST" })
      Object.defineProperty(req, "formData", {
        value: () => Promise.resolve(formData),
      })

      const res = await POST(req)
      expect(res.status).toBe(400)
    })

    it("sube imágenes válidas", async () => {
      const { POST } = await import("@/app/api/admin/upload/route")
      const formData = new FormData()
      const file = new File(["data"], "test.jpg", { type: "image/jpeg" })
      formData.append("files", file)
      formData.append("slug", "test-product")

      const req = createRequest("/api/admin/upload", { method: "POST" })
      Object.defineProperty(req, "formData", {
        value: () => Promise.resolve(formData),
      })

      const res = await POST(req)
      const data = await res.json()

      expect(data.urls).toHaveLength(1)
      expect(data.urls[0]).toContain("/images/productos/test-product/")
    })

    it("rechaza tipo no permitido", async () => {
      const { POST } = await import("@/app/api/admin/upload/route")
      const formData = new FormData()
      const file = new File(["data"], "test.pdf", { type: "application/pdf" })
      formData.append("files", file)
      formData.append("slug", "test-product")

      const req = createRequest("/api/admin/upload", { method: "POST" })
      Object.defineProperty(req, "formData", {
        value: () => Promise.resolve(formData),
      })

      const res = await POST(req)
      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toContain("Tipo no permitido")
    })
  })
})
