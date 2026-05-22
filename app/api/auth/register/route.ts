import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"
import { z } from "zod"

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const { email, password, name } = parsed.data

  const existing = await prisma.customer.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json(
      { error: "Ya existe una cuenta con este email" },
      { status: 409 }
    )
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const customer = await prisma.customer.create({
    data: { email, passwordHash, name },
  })

  return NextResponse.json(
    { id: customer.id, email: customer.email, name: customer.name },
    { status: 201 }
  )
}
