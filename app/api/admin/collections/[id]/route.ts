import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"

type Params = { params: Promise<{ id: string }> }

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
})

export async function PUT(request: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const collection = await prisma.collection.update({
    where: { id: parseInt(id) },
    data: parsed.data,
  })

  revalidatePath("/tienda")
  revalidatePath(`/colecciones/${collection.slug}`)

  return NextResponse.json(collection)
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const collection = await prisma.collection.findUnique({
    where: { id: parseInt(id) },
    include: { _count: { select: { products: true } } },
  })

  if (!collection) {
    return NextResponse.json({ error: "Colección no encontrada" }, { status: 404 })
  }

  if (collection._count.products > 0) {
    return NextResponse.json(
      { error: "No se puede eliminar una colección con productos asociados" },
      { status: 400 }
    )
  }

  await prisma.collection.delete({ where: { id: parseInt(id) } })

  revalidatePath("/tienda")
  revalidatePath(`/colecciones/${collection.slug}`)

  return NextResponse.json({ deleted: true })
}
