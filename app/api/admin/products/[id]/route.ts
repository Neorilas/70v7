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

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: { orderBy: [{ size: "asc" }, { color: "asc" }] },
      collection: true,
    },
  })

  if (!product) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
  }

  return NextResponse.json({
    ...product,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
  })
}

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  shortDesc: z.string().optional().nullable(),
  seoTitle: z.string().max(70).optional().nullable(),
  seoDescription: z.string().max(160).optional().nullable(),
  price: z.number().positive().optional(),
  comparePrice: z.number().positive().optional().nullable(),
  sku: z.string().optional().nullable(),
  collectionId: z.number().optional().nullable(),
  isFeatured: z.boolean().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  variants: z.array(
    z.object({
      id: z.number().optional(),
      size: z.string().default(""),
      color: z.string().default(""),
      colorHex: z.string().optional().nullable(),
      sku: z.string().optional().nullable(),
      stock: z.number().int().min(0),
      active: z.boolean().optional(),
    })
  ).optional(),
  images: z.array(
    z.object({
      id: z.number().optional(),
      url: z.string(),
      altText: z.string().optional().nullable(),
      position: z.number().int(),
      isMain: z.boolean(),
    })
  ).optional(),
})

export async function PUT(request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const productId = parseInt(id)
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos", details: parsed.error.format() }, { status: 400 })
  }

  const { variants, images, ...productData } = parsed.data

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: productId },
      data: productData,
    })

    if (variants) {
      const existingIds = variants.filter((v) => v.id).map((v) => v.id!)
      await tx.productVariant.deleteMany({
        where: { productId, id: { notIn: existingIds } },
      })
      for (const variant of variants) {
        if (variant.id) {
          const { id: variantId, ...data } = variant
          await tx.productVariant.update({ where: { id: variantId }, data })
        } else {
          await tx.productVariant.create({ data: { productId, ...variant } })
        }
      }
    }

    if (images) {
      const existingIds = images.filter((i) => i.id).map((i) => i.id!)
      await tx.productImage.deleteMany({
        where: { productId, id: { notIn: existingIds } },
      })
      for (const image of images) {
        if (image.id) {
          const { id: imageId, ...data } = image
          await tx.productImage.update({ where: { id: imageId }, data })
        } else {
          await tx.productImage.create({ data: { productId, ...image } })
        }
      }
    }
  })

  const updated = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: true,
      collection: true,
    },
  })

  revalidatePath("/tienda")
  revalidatePath(`/tienda/${updated?.slug}`)
  revalidatePath("/")

  return NextResponse.json(updated)
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id: parseInt(id) } })

  if (!product) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
  }

  await prisma.product.delete({ where: { id: parseInt(id) } })

  revalidatePath("/tienda")
  revalidatePath(`/tienda/${product.slug}`)
  revalidatePath("/")

  return NextResponse.json({ deleted: true })
}
