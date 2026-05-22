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

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const heroes = await prisma.hero.findMany({
    orderBy: { sortOrder: "asc" },
  })

  return NextResponse.json(heroes)
}

const createSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  ctaText: z.string().optional(),
  ctaUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  bgColor: z.string().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
})

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const hero = await prisma.hero.create({ data: parsed.data })

  revalidatePath("/")

  return NextResponse.json(hero, { status: 201 })
}

const reorderSchema = z.object({
  orderedIds: z.array(z.number()),
})

export async function PUT(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = reorderSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  await prisma.$transaction(
    parsed.data.orderedIds.map((id, index) =>
      prisma.hero.update({ where: { id }, data: { sortOrder: index } })
    )
  )

  revalidatePath("/")

  return NextResponse.json({ reordered: true })
}
