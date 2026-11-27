import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { createRequest } from "./helpers/request"

describe("GET /api/collections", () => {
  beforeEach(() => {
    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      { id: 1, slug: "dragones", name: "Dragones", active: true, _count: { products: 5 } },
      { id: 2, slug: "santos", name: "Santos", active: true, _count: { products: 3 } },
    ] as never)
  })

  it("devuelve colecciones activas", async () => {
    const { GET } = await import("@/app/api/collections/route")
    const res = await GET()
    const data = await res.json()

    expect(data).toHaveLength(2)
    expect(data[0].slug).toBe("dragones")
    expect(data[0]._count.products).toBe(5)
  })
})
