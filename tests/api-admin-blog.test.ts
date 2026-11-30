import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { createRequest } from "./helpers/request"

const adminSession = { user: { id: "1", email: "admin@test.com", role: "admin" } }

describe("Admin Blog API", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(auth).mockResolvedValue(adminSession as never)
  })

  describe("GET /api/admin/blog", () => {
    beforeEach(() => {
      vi.mocked(prisma.blogPost.findMany).mockResolvedValue([
        { id: 1, title: "Test Post", slug: "test-post", published: true, tags: "fe,test" },
      ] as never)
      vi.mocked(prisma.blogPost.count).mockResolvedValue(1)
    })

    it("devuelve posts para admin", async () => {
      const { GET } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog")
      const res = await GET(req)
      const data = await res.json()

      expect(data.posts).toHaveLength(1)
      expect(data.posts[0].title).toBe("Test Post")
      expect(data.pagination.total).toBe(1)
    })

    it("devuelve 401 sin sesión admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog")
      const res = await GET(req)
      expect(res.status).toBe(401)
    })

    it("filtra por búsqueda", async () => {
      const { GET } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog?search=test")
      await GET(req)

      expect(prisma.blogPost.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ title: { contains: "test", mode: "insensitive" } }),
            ]),
          }),
        })
      )
    })
  })

  describe("POST /api/admin/blog", () => {
    it("crea post", async () => {
      vi.mocked(prisma.blogPost.create).mockResolvedValue({ id: 1, slug: "nuevo-post" } as never)

      const { POST } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: { title: "Nuevo Post", slug: "nuevo-post", content: "<p>Contenido</p>" },
      })
      const res = await POST(req)

      expect(res.status).toBe(201)
      expect(prisma.blogPost.create).toHaveBeenCalled()
    })

    it("crea post con campos SEO", async () => {
      vi.mocked(prisma.blogPost.create).mockResolvedValue({ id: 2, slug: "seo-post" } as never)

      const { POST } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: {
          title: "SEO Post", slug: "seo-post", content: "<p>Test</p>",
          seoTitle: "Título SEO del blog",
          seoDescription: "Meta descripción del artículo.",
        },
      })
      const res = await POST(req)

      expect(res.status).toBe(201)
      expect(prisma.blogPost.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            seoTitle: "Título SEO del blog",
            seoDescription: "Meta descripción del artículo.",
          }),
        })
      )
    })

    it("rechaza seoTitle mayor de 70 caracteres", async () => {
      const { POST } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: { title: "X", slug: "x", content: "c", seoTitle: "a".repeat(71) },
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })

    it("rechaza body sin content", async () => {
      const { POST } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: { title: "Sin contenido", slug: "sin-contenido" },
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { POST } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: { title: "X", slug: "x", content: "c" },
      })
      const res = await POST(req)
      expect(res.status).toBe(401)
    })
  })

  describe("GET /api/admin/blog/[id]", () => {
    it("devuelve detalle de post", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue({
        id: 1, title: "Test", slug: "test", content: "<p>Test</p>", published: false,
      } as never)

      const { GET } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1")
      const res = await GET(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.title).toBe("Test")
    })

    it("devuelve 404 si no existe", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue(null)

      const { GET } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/999")
      const res = await GET(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })
  })

  describe("PUT /api/admin/blog/[id]", () => {
    it("actualiza post", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)
      vi.mocked(prisma.blogPost.update).mockResolvedValue({ id: 1, slug: "test", title: "Actualizado" } as never)

      const { PUT } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1", {
        method: "PUT",
        body: { title: "Actualizado" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(200)
      expect(prisma.blogPost.update).toHaveBeenCalled()
    })

    it("devuelve 404 si post no existe", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue(null)

      const { PUT } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/999", {
        method: "PUT",
        body: { title: "X" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { PUT } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1", {
        method: "PUT",
        body: { title: "X" },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })

    it("rechaza body inválido", async () => {
      const { PUT } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1", {
        method: "PUT",
        body: { seoTitle: "a".repeat(71) },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(400)
    })
  })

  describe("POST /api/admin/blog - scheduledAt", () => {
    it("crea post con scheduledAt", async () => {
      vi.mocked(prisma.blogPost.create).mockResolvedValue({ id: 3, slug: "scheduled" } as never)

      const { POST } = await import("@/app/api/admin/blog/route")
      const scheduledDate = new Date("2027-01-15T10:00:00Z").toISOString()
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: {
          title: "Programado", slug: "scheduled", content: "<p>Test</p>",
          scheduledAt: scheduledDate,
        },
      })
      const res = await POST(req)

      expect(res.status).toBe(201)
      expect(prisma.blogPost.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            scheduledAt: new Date(scheduledDate),
          }),
        })
      )
    })

    it("crea post con scheduledAt null", async () => {
      vi.mocked(prisma.blogPost.create).mockResolvedValue({ id: 4, slug: "no-schedule" } as never)

      const { POST } = await import("@/app/api/admin/blog/route")
      const req = createRequest("/api/admin/blog", {
        method: "POST",
        body: {
          title: "Sin programar", slug: "no-schedule", content: "<p>Test</p>",
          scheduledAt: null,
        },
      })
      const res = await POST(req)

      expect(res.status).toBe(201)
      expect(prisma.blogPost.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            scheduledAt: null,
          }),
        })
      )
    })
  })

  describe("PUT /api/admin/blog/[id] - scheduledAt", () => {
    it("actualiza scheduledAt", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)
      vi.mocked(prisma.blogPost.update).mockResolvedValue({ id: 1, slug: "test" } as never)

      const { PUT } = await import("@/app/api/admin/blog/[id]/route")
      const scheduledDate = new Date("2027-02-01T08:00:00Z").toISOString()
      const req = createRequest("/api/admin/blog/1", {
        method: "PUT",
        body: { scheduledAt: scheduledDate },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(200)
      expect(prisma.blogPost.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            scheduledAt: new Date(scheduledDate),
          }),
        })
      )
    })

    it("limpia scheduledAt con null", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)
      vi.mocked(prisma.blogPost.update).mockResolvedValue({ id: 1, slug: "test" } as never)

      const { PUT } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1", {
        method: "PUT",
        body: { scheduledAt: null },
      })
      const res = await PUT(req, { params: Promise.resolve({ id: "1" }) })

      expect(res.status).toBe(200)
      expect(prisma.blogPost.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            scheduledAt: null,
          }),
        })
      )
    })
  })

  describe("GET /api/admin/blog/tags", () => {
    it("devuelve tags únicos", async () => {
      vi.mocked(prisma.blogPost.findMany).mockResolvedValue([
        { tags: "fe, anime" },
        { tags: "fe, moda" },
        { tags: "cultura pop" },
      ] as never)

      const { GET } = await import("@/app/api/admin/blog/tags/route")
      const res = await GET()
      const data = await res.json()

      expect(data.tags).toContain("fe")
      expect(data.tags).toContain("anime")
      expect(data.tags).toContain("moda")
      expect(data.tags).toContain("cultura pop")
      const feCount = data.tags.filter((t: string) => t === "fe").length
      expect(feCount).toBe(1)
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)
      const { GET } = await import("@/app/api/admin/blog/tags/route")
      const res = await GET()
      expect(res.status).toBe(401)
    })
  })

  describe("DELETE /api/admin/blog/[id]", () => {
    it("elimina post", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue({ id: 1, slug: "test" } as never)
      vi.mocked(prisma.blogPost.delete).mockResolvedValue({} as never)

      const { DELETE } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      const data = await res.json()

      expect(data.deleted).toBe(true)
    })

    it("devuelve 404 si post no existe", async () => {
      vi.mocked(prisma.blogPost.findUnique).mockResolvedValue(null)

      const { DELETE } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/999")
      const res = await DELETE(req, { params: Promise.resolve({ id: "999" }) })
      expect(res.status).toBe(404)
    })

    it("devuelve 401 sin admin", async () => {
      vi.mocked(auth).mockResolvedValue(null)

      const { DELETE } = await import("@/app/api/admin/blog/[id]/route")
      const req = createRequest("/api/admin/blog/1")
      const res = await DELETE(req, { params: Promise.resolve({ id: "1" }) })
      expect(res.status).toBe(401)
    })
  })
})
