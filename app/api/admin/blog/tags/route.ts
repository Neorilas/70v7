import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth"

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const posts = await prisma.blogPost.findMany({
    where: { tags: { not: null } },
    select: { tags: true },
  })

  const tagSet = new Set<string>()
  for (const post of posts) {
    if (post.tags) {
      post.tags.split(",").forEach((t) => {
        const trimmed = t.trim()
        if (trimmed) tagSet.add(trimmed)
      })
    }
  }

  return NextResponse.json({ tags: Array.from(tagSet).sort() })
}
