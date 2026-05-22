import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"
import bcrypt from "bcryptjs"
import { z } from "zod"

async function requireCustomer() {
  const session = await auth()
  if (!session?.user || session.user.role !== "customer") return null
  return session
}

export async function GET() {
  const session = await requireCustomer()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const customer = await prisma.customer.findUnique({
    where: { id: parseInt(session.user.id) },
    include: { addresses: { orderBy: { isDefault: "desc" } } },
  })

  if (!customer) {
    return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 })
  }

  return NextResponse.json({
    id: customer.id,
    email: customer.email,
    name: customer.name,
    phone: customer.phone,
    addresses: customer.addresses,
  })
}

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional().nullable(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
  addresses: z.array(
    z.object({
      id: z.number().optional(),
      label: z.string().optional(),
      name: z.string().min(1),
      addressLine1: z.string().min(1),
      addressLine2: z.string().optional().nullable(),
      city: z.string().min(1),
      province: z.string().optional().nullable(),
      postalCode: z.string().min(5).max(5),
      country: z.string().optional(),
      phone: z.string().optional().nullable(),
      isDefault: z.boolean().optional(),
    })
  ).optional(),
})

export async function PUT(request: NextRequest) {
  const session = await requireCustomer()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const customerId = parseInt(session.user.id)
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }

  const { currentPassword, newPassword, addresses, ...profileData } = parsed.data

  if (newPassword) {
    if (!currentPassword) {
      return NextResponse.json(
        { error: "Se requiere la contraseña actual" },
        { status: 400 }
      )
    }
    const customer = await prisma.customer.findUnique({ where: { id: customerId } })
    if (!customer) {
      return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 })
    }
    const isValid = await bcrypt.compare(currentPassword, customer.passwordHash)
    if (!isValid) {
      return NextResponse.json({ error: "Contraseña actual incorrecta" }, { status: 400 })
    }
    (profileData as Record<string, unknown>).passwordHash = await bcrypt.hash(newPassword, 12)
  }

  await prisma.$transaction(async (tx) => {
    if (Object.keys(profileData).length > 0) {
      await tx.customer.update({ where: { id: customerId }, data: profileData })
    }

    if (addresses) {
      const existingIds = addresses.filter((a) => a.id).map((a) => a.id!)
      await tx.customerAddress.deleteMany({
        where: { customerId, id: { notIn: existingIds } },
      })
      for (const addr of addresses) {
        if (addr.id) {
          const { id: addrId, ...data } = addr
          await tx.customerAddress.update({ where: { id: addrId }, data })
        } else {
          await tx.customerAddress.create({ data: { customerId, ...addr } })
        }
      }
    }
  })

  const updated = await prisma.customer.findUnique({
    where: { id: customerId },
    include: { addresses: { orderBy: { isDefault: "desc" } } },
  })

  return NextResponse.json({
    id: updated!.id,
    email: updated!.email,
    name: updated!.name,
    phone: updated!.phone,
    addresses: updated!.addresses,
  })
}
