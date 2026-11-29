import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"

const makeProduct = (id: number, name: string) => ({
  id,
  slug: `producto-${id}`,
  name,
  price: 25,
  comparePrice: null,
  images: [{ url: `/img/${id}.jpg` }],
  variants: [{ stock: 10 }],
  collection: { name: "Col", slug: "col" },
})

describe("getRelatedProducts", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.mocked(prisma.product.findMany).mockReset()
  })

  it("devuelve 4 productos de la misma colección", async () => {
    const related = [makeProduct(2, "B"), makeProduct(3, "C"), makeProduct(4, "D"), makeProduct(5, "E")]
    vi.mocked(prisma.product.findMany).mockResolvedValueOnce(related as never)

    const { getRelatedProducts } = await import("@/lib/related-products")
    const result = await getRelatedProducts(1, 10)

    expect(result).toHaveLength(4)
    expect(prisma.product.findMany).toHaveBeenCalledTimes(1)
    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          active: true,
          collectionId: 10,
          id: { not: 1 },
        }),
        take: 4,
      })
    )
  })

  it("rellena con productos aleatorios si la colección tiene menos de 4", async () => {
    const sameCollection = [makeProduct(2, "B"), makeProduct(3, "C")]
    const filler = [makeProduct(10, "X"), makeProduct(11, "Y")]
    vi.mocked(prisma.product.findMany)
      .mockResolvedValueOnce(sameCollection as never)
      .mockResolvedValueOnce(filler as never)

    const { getRelatedProducts } = await import("@/lib/related-products")
    const result = await getRelatedProducts(1, 10)

    expect(result).toHaveLength(4)
    expect(prisma.product.findMany).toHaveBeenCalledTimes(2)
    expect(prisma.product.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          active: true,
          id: { notIn: [1, 2, 3] },
        }),
        take: 2,
      })
    )
  })

  it("devuelve solo productos aleatorios si no tiene colección", async () => {
    const filler = [makeProduct(2, "B"), makeProduct(3, "C"), makeProduct(4, "D"), makeProduct(5, "E")]
    vi.mocked(prisma.product.findMany).mockResolvedValueOnce(filler as never)

    const { getRelatedProducts } = await import("@/lib/related-products")
    const result = await getRelatedProducts(1, null)

    expect(result).toHaveLength(4)
    expect(prisma.product.findMany).toHaveBeenCalledTimes(1)
    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          active: true,
          id: { notIn: [1] },
        }),
        take: 4,
      })
    )
  })

  it("devuelve lista vacía si no hay productos disponibles", async () => {
    vi.mocked(prisma.product.findMany).mockResolvedValue([] as never)

    const { getRelatedProducts } = await import("@/lib/related-products")
    const result = await getRelatedProducts(1, null)

    expect(result).toHaveLength(0)
  })
})
