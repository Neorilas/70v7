/**
 * Limpia coverImage rotas de posts del blog.
 * Solo elimina el valor si el fichero no existe en public/.
 *
 * Ejecutar: npx tsx scripts/fix-blog-coverimage.ts
 */
import { PrismaClient } from "@prisma/client"
import { existsSync, readFileSync } from "fs"
import { resolve } from "path"

const envPath = resolve(__dirname, "../.env")
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const t = line.trim()
    if (!t || t.startsWith("#")) continue
    const eq = t.indexOf("=")
    if (eq === -1) continue
    const k = t.slice(0, eq).trim()
    const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
    if (!process.env[k]) process.env[k] = v
  }
}

const p = new PrismaClient()

async function main() {
  const posts = await p.blogPost.findMany({
    where: { coverImage: { not: null } },
    select: { id: true, slug: true, coverImage: true },
  })

  const broken = posts.filter(
    (post) => post.coverImage && !existsSync(resolve(__dirname, "../public", post.coverImage.replace(/^\//, "")))
  )

  if (broken.length === 0) {
    console.log("No hay coverImage rotas.")
    return
  }

  console.log(`Encontradas ${broken.length} coverImage rotas:`)
  for (const b of broken) console.log(`  ${b.slug}: ${b.coverImage}`)

  const result = await p.blogPost.updateMany({
    where: { id: { in: broken.map((b) => b.id) } },
    data: { coverImage: null },
  })
  console.log(`Limpiadas ${result.count} entradas.`)
}

main().finally(() => p.$disconnect())
