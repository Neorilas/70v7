import type { MetadataRoute } from "next"
import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections, blogPosts] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.collection.findMany({
      where: { active: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
    }),
  ])

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/tienda`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/colecciones`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/sobre-nosotros`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/envios`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/devoluciones`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/contacto`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/preguntas-frecuentes`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/tallajes`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
  ]

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${BASE}/tienda/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))

  const collectionPages: MetadataRoute.Sitemap = collections.map((c) => ({
    url: `${BASE}/colecciones/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }))

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((bp) => ({
    url: `${BASE}/blog/${bp.slug}`,
    lastModified: bp.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  return [...staticPages, ...productPages, ...collectionPages, ...blogPages]
}
