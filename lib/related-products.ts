import { prisma } from "@/lib/db"

const RELATED_COUNT = 4

const relatedInclude = {
  images: { where: { isMain: true }, take: 1 },
  variants: { where: { active: true }, select: { id: true, size: true, color: true, colorHex: true, stock: true } },
  collection: { select: { name: true, slug: true } },
} as const

export async function getRelatedProducts(productId: number, collectionId: number | null) {
  let products = collectionId
    ? await prisma.product.findMany({
        where: { active: true, collectionId, id: { not: productId } },
        include: relatedInclude,
        take: RELATED_COUNT,
      })
    : []

  if (products.length < RELATED_COUNT) {
    const excludeIds = [productId, ...products.map((p) => p.id)]
    const filler = await prisma.product.findMany({
      where: { active: true, id: { notIn: excludeIds } },
      include: relatedInclude,
      take: RELATED_COUNT - products.length,
    })
    products = [...products, ...filler]
  }

  return products
}
