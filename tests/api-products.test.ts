import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { createRequest } from "./helpers/request"

const mockProducts = [
  {
    id: 1,
    slug: "camiseta-dragon",
    name: "Camiseta Dragon",
    price: 29.99,
    comparePrice: null,
    isFeatured: true,
    collection: { name: "Dragones", slug: "dragones" },
    images: [{ url: "/img/dragon.jpg" }],
    variants: [{ stock: 10 }, { stock: 5 }],
  },
]

describe("GET /api/products", () => {
  beforeEach(() => {
    vi.mocked(prisma.product.findMany).mockResolvedValue(mockProducts as never)
    vi.mocked(prisma.product.count).mockResolvedValue(1)
  })

  it("devuelve lista paginada de productos", async () => {
    const { GET } = await import("@/app/api/products/route")
    const req = createRequest("/api/products")
    const res = await GET(req)
    const data = await res.json()

    expect(data.products).toHaveLength(1)
    expect(data.products[0].slug).toBe("camiseta-dragon")
    expect(data.products[0].price).toBe(29.99)
    expect(data.products[0].totalStock).toBe(15)
    expect(data.pagination).toEqual({ page: 1, limit: 12, total: 1, totalPages: 1 })
  })

  it("filtra por colección", async () => {
    const { GET } = await import("@/app/api/products/route")
    const req = createRequest("/api/products?collection=dragones")
    await GET(req)

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          active: true,
          collection: { slug: "dragones" },
        }),
      })
    )
  })

  it("filtra por featured", async () => {
    const { GET } = await import("@/app/api/products/route")
    const req = createRequest("/api/products?featured=true")
    await GET(req)

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ isFeatured: true }),
      })
    )
  })

  it("filtra por búsqueda", async () => {
    const { GET } = await import("@/app/api/products/route")
    const req = createRequest("/api/products?search=dragon")
    await GET(req)

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ name: { contains: "dragon", mode: "insensitive" } }),
      })
    )
  })

  it("respeta paginación", async () => {
    const { GET } = await import("@/app/api/products/route")
    const req = createRequest("/api/products?page=2&limit=5")
    await GET(req)

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 5, take: 5 })
    )
  })
})

describe("GET /api/products/[slug]", () => {
  it("devuelve detalle de producto", async () => {
    vi.mocked(prisma.product.findUnique).mockResolvedValue({
      id: 1,
      slug: "camiseta-dragon",
      name: "Camiseta Dragon",
      price: 29.99,
      comparePrice: null,
      images: [],
      variants: [],
      collection: { id: 1, name: "Dragones", slug: "dragones" },
    } as never)

    const { GET } = await import("@/app/api/products/[slug]/route")
    const req = createRequest("/api/products/camiseta-dragon")
    const res = await GET(req, { params: Promise.resolve({ slug: "camiseta-dragon" }) })
    const data = await res.json()

    expect(data.slug).toBe("camiseta-dragon")
    expect(data.price).toBe(29.99)
  })

  it("devuelve 404 si no existe", async () => {
    vi.mocked(prisma.product.findUnique).mockResolvedValue(null)

    const { GET } = await import("@/app/api/products/[slug]/route")
    const req = createRequest("/api/products/no-existe")
    const res = await GET(req, { params: Promise.resolve({ slug: "no-existe" }) })

    expect(res.status).toBe(404)
  })
})
