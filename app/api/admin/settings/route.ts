import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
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

  const settings = await prisma.storeSetting.findMany()
  const result = Object.fromEntries(settings.map((s) => [s.keyName, s.value]))

  return NextResponse.json(result)
}

const updateSchema = z.record(z.string(), z.string().nullable())

export async function PUT(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  await prisma.$transaction(
    Object.entries(parsed.data).map(([keyName, value]) =>
      prisma.storeSetting.upsert({
        where: { keyName },
        update: { value: value ?? "" },
        create: { keyName, value: value ?? "" },
      })
    )
  )

  revalidatePath("/contacto")
  revalidatePath("/envios")

  const settings = await prisma.storeSetting.findMany()
  const result = Object.fromEntries(settings.map((s) => [s.keyName, s.value]))

  return NextResponse.json(result)
}
