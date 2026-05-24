export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { CollectionBanner } from "@/components/store/CollectionBanner"
import { ProductCard } from "@/components/store/ProductCard"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const collection = await prisma.collection.findUnique({
    where: { slug, active: true },
    select: { name: true, description: true },
  })

  if (!collection) return { title: "Coleccion no encontrada" }

  return {
    title: collection.name,
    description: collection.description || `Coleccion ${collection.name} — 70v7`,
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
      variants: { where: { active: true }, select: { stock: true } },
      collection: { select: { name: true, slug: true } },
    },
    orderBy: { sortOrder: "asc" },
  })

  const mapped = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    mainImage: p.images[0]?.url || null,
    totalStock: p.variants.reduce((sum, v) => sum + v.stock, 0),
    collection: p.collection,
  }))

  return (
    <>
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
            <p className="text-muted text-lg">No hay productos en esta coleccion</p>
          </div>
        )}
      </div>
    </>
  )
}
