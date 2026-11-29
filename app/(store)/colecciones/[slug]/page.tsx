export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { CollectionBanner } from "@/components/store/CollectionBanner"
import { ProductCard } from "@/components/store/ProductCard"
import { JsonLd, collectionJsonLd, breadcrumbJsonLd } from "@/components/seo/JsonLd"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const collection = await prisma.collection.findUnique({
    where: { slug, active: true },
    select: { name: true, description: true },
  })

  if (!collection) return { title: "Colección no encontrada" }

  const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"
  return {
    title: `${collection.name} — Colección 70v7`,
    description: collection.description || `Colección ${collection.name} de ropa católica. Descubre los diseños únicos de 70v7.`,
    alternates: { canonical: `/colecciones/${slug}` },
    openGraph: {
      title: `${collection.name} | 70v7`,
      description: collection.description || `Colección ${collection.name} — 70v7`,
      url: `${BASE}/colecciones/${slug}`,
    },
  }
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params

  const collection = await prisma.collection.findUnique({
    where: { slug, active: true },
  })

  if (!collection) notFound()

  const products = await prisma.product.findMany({
    where: { active: true, collectionId: collection.id },
    include: {
      images: { where: { isMain: true }, take: 1 },
      variants: { where: { active: true }, select: { id: true, size: true, color: true, colorHex: true, stock: true } },
      collection: { select: { name: true, slug: true } },
    },
    orderBy: { sortOrder: "asc" },
  })

  const mapped = products.map((p) => ({
    id: p.id,
    productId: p.id,
    slug: p.slug,
    name: p.name,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    mainImage: p.images[0]?.url || null,
    totalStock: p.variants.reduce((sum, v) => sum + v.stock, 0),
    collection: p.collection,
    productId: p.id,
    variants: p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, colorHex: v.colorHex, stock: v.stock })),
  }))

  const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

  return (
    <>
      <JsonLd data={collectionJsonLd({
        name: collection.name,
        description: collection.description,
        slug: collection.slug,
        products: mapped.map((p) => ({ name: p.name, slug: p.slug })),
      })} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Inicio", url: BASE },
        { name: "Colecciones", url: `${BASE}/colecciones` },
        { name: collection.name, url: `${BASE}/colecciones/${collection.slug}` },
      ])} />

      <CollectionBanner
        name={collection.name}
        description={collection.description}
        imageUrl={collection.imageUrl}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {mapped.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {mapped.map((p) => (
              <ProductCard key={p.id} {...p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted text-lg">No hay productos en esta colección</p>
          </div>
        )}
      </div>
    </>
  )
}
