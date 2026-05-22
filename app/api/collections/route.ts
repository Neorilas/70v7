import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  const collections = await prisma.collection.findMany({
    where: { active: true },
    include: {
      _count: { select: { products: { where: { active: true } } } },
    },
    orderBy: { sortOrder: "asc" },
  })

  return NextResponse.json(collections)
}
