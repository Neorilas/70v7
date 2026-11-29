import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"

async function requireAdmin() {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") return null
  return session
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")
  const search = searchParams.get("search")
  const collectionId = searchParams.get("collectionId")

  const where: Record<string, unknown> = {}
  if (search) where.name = { contains: search }
  if (collectionId) where.collectionId = parseInt(collectionId)

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { where: { isMain: true }, take: 1 },
        variants: { select: { stock: true } },
        collection: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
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
    active: p.active,
    isFeatured: p.isFeatured,
    collection: p.collection?.name || null,
    mainImage: p.images[0]?.url || null,
    totalStock: p.variants.reduce((sum, v) => sum + v.stock, 0),
  }))

  return NextResponse.json({
    products: result,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  shortDesc: z.string().optional(),
  seoTitle: z.string().max(70).optional().nullable(),
  seoDescription: z.string().max(160).optional().nullable(),
  price: z.number().positive(),
  comparePrice: z.number().positive().optional().nullable(),
  sku: z.string().optional(),
  collectionId: z.number().optional().nullable(),
  isFeatured: z.boolean().optional(),
  active: z.boolean().optional(),
  variants: z.array(
    z.object({
      size: z.string().default(""),
      color: z.string().default(""),
      colorHex: z.string().optional().nullable(),
      sku: z.string().optional().nullable(),
      stock: z.number().int().min(0),
    })
  ).optional(),
  images: z.array(
    z.object({
      url: z.string(),
      altText: z.string().optional().nullable(),
      position: z.number().int(),
      isMain: z.boolean(),
    })
  ).optional(),
})

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos", details: parsed.error.format() }, { status: 400 })
  }

  const { variants, images, ...productData } = parsed.data

  const product = await prisma.product.create({
    data: {
      ...productData,
      variants: variants ? { create: variants } : undefined,
      images: images ? { create: images } : undefined,
    },
    include: {
      variants: true,
      images: { orderBy: { position: "asc" } },
      collection: true,
    },
  })

  revalidatePath("/tienda")
  revalidatePath("/")

  return NextResponse.json(product, { status: 201 })
}
