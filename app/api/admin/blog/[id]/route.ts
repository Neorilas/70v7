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
  const post = await prisma.blogPost.findUnique({
    where: { id: parseInt(id) },
  })

  if (!post) {
    return NextResponse.json({ error: "Post no encontrado" }, { status: 404 })
  }

  return NextResponse.json(post)
}

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  excerpt: z.string().optional().nullable(),
  content: z.string().min(1).optional(),
  coverImage: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  seoTitle: z.string().max(70).optional().nullable(),
  seoDescription: z.string().max(160).optional().nullable(),
  published: z.boolean().optional(),
  publishedAt: z.string().datetime().optional().nullable(),
  scheduledAt: z.string().datetime().optional().nullable(),
})

export async function PUT(request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const postId = parseInt(id)
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos", details: parsed.error.format() }, { status: 400 })
  }

  const existing = await prisma.blogPost.findUnique({ where: { id: postId } })
  if (!existing) {
    return NextResponse.json({ error: "Post no encontrado" }, { status: 404 })
  }

  const { publishedAt, scheduledAt, ...rest } = parsed.data

  const updated = await prisma.blogPost.update({
    where: { id: postId },
    data: {
      ...rest,
      ...(publishedAt !== undefined
        ? { publishedAt: publishedAt ? new Date(publishedAt) : null }
        : {}),
      ...(scheduledAt !== undefined
        ? { scheduledAt: scheduledAt ? new Date(scheduledAt) : null }
        : {}),
    },
  })

  revalidatePath("/blog")
  revalidatePath(`/blog/${updated.slug}`)

  return NextResponse.json(updated)
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await params
  const post = await prisma.blogPost.findUnique({ where: { id: parseInt(id) } })

  if (!post) {
    return NextResponse.json({ error: "Post no encontrado" }, { status: 404 })
  }

  await prisma.blogPost.delete({ where: { id: parseInt(id) } })

  revalidatePath("/blog")
  revalidatePath(`/blog/${post.slug}`)

  return NextResponse.json({ deleted: true })
}
