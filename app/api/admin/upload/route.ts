import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import crypto from "crypto"

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
}
const MAX_SIZE = 10 * 1024 * 1024
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const formData = await request.formData()
  const slugRaw = formData.get("slug")
  if (typeof slugRaw !== "string" || !slugRaw) {
    return NextResponse.json({ error: "Falta slug" }, { status: 400 })
  }
  const slug = slugRaw

  const singleFile = formData.get("file")
  const multiFiles = formData.getAll("files")
  const isBlog = singleFile instanceof File && multiFiles.length === 0
  const files = isBlog ? [singleFile] : multiFiles

  if (files.length === 0) {
    return NextResponse.json({ error: "Faltan archivos" }, { status: 400 })
  }

  if (!isBlog && !SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "Slug inválido" }, { status: 400 })
  }

  for (const file of files) {
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Archivo inválido" }, { status: 400 })
    }
    if (!ALLOWED_TYPES[file.type]) {
      return NextResponse.json({ error: `Tipo no permitido: ${file.type}` }, { status: 400 })
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Archivo demasiado grande (máx. 10MB)" }, { status: 400 })
    }
  }

  const subdir = isBlog ? "images/blog" : `images/productos/${slug}`
  const dir = path.join(process.cwd(), "public", ...subdir.split("/"))
  await mkdir(dir, { recursive: true })

  const urls: string[] = []

  for (const file of files as File[]) {
    const ext = ALLOWED_TYPES[file.type]
    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())

    await writeFile(path.join(dir, filename), buffer)
    urls.push(`/${subdir}/${filename}`)
  }

  return NextResponse.json(isBlog ? { url: urls[0] } : { urls })
}
