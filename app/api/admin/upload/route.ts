import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const formData = await request.formData()
  const slug = formData.get("slug") as string

  // Acepta "file" (singular, blog) o "files" (plural, productos)
  const singleFile = formData.get("file") as File | null
  const multiFiles = formData.getAll("files") as File[]
  const files = singleFile ? [singleFile] : multiFiles

  if (files.length === 0 || !slug) {
    return NextResponse.json({ error: "Faltan archivos o slug" }, { status: 400 })
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"]
  const maxSize = 10 * 1024 * 1024

  const isBlog = singleFile !== null && !formData.has("files")
  const subdir = isBlog ? path.join("images", "blog") : path.join("images", "productos", slug)
  const dir = path.join(process.cwd(), "public", subdir)
  await mkdir(dir, { recursive: true })

  const urls: string[] = []

  for (const file of files) {
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Tipo no permitido: ${file.type}` },
        { status: 400 }
      )
    }
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `Archivo demasiado grande (máx. 10MB)` },
        { status: 400 }
      )
    }

    const ext = file.name.split(".").pop() || "jpg"
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())

    await writeFile(path.join(dir, filename), buffer)
    urls.push(`/${subdir}/${filename}`)
  }

  return NextResponse.json(isBlog ? { url: urls[0] } : { urls })
}
