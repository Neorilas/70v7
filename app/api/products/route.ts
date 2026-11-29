import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const collection = searchParams.get("collection")
  const featured = searchParams.get("featured")
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "12")
  const search = searchParams.get("search")

  const where: Record<string, unknown> = { active: true }

  if (collection) {
    where.collection = { slug: collection }
  }
  if (featured === "true") {
    where.isFeatured = true
  }
  if (search) {
    where.name = { contains: search.slice(0, 100), mode: "insensitive" }
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { where: { isMain: true }, take: 1 },
        variants: { where: { active: true }, select: { stock: true } },
        collection: { select: { name: true, slug: true } },
      },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  const result = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    isFeatured: p.isFeatured,
    collection: p.collection,
    mainImage: p.images[0]?.url || null,
    totalStock: p.variants.reduce((sum, v) => sum + v.stock, 0),
  }))

  return NextResponse.json({
    products: result,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}
