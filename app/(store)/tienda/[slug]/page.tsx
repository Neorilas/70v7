export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ProductGallery } from "@/components/store/ProductGallery"
import { ProductDetail } from "./ProductDetail"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug, active: true },
    select: { name: true, shortDesc: true, images: { where: { isMain: true }, take: 1 } },
  })

  if (!product) return { title: "Producto no encontrado" }

  return {
    title: product.name,
    description: product.shortDesc || `${product.name} — Ropa catolica con estetica friki.`,
    openGraph: {
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params

  const product = await prisma.product.findUnique({
    where: { slug, active: true },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: { where: { active: true }, orderBy: { size: "asc" } },
      collection: { select: { id: true, name: true, slug: true } },
    },
  })

  if (!product) notFound()

  const serialized = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    shortDesc: product.shortDesc,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    collection: product.collection,
    images: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      altText: img.altText,
    })),
    variants: product.variants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      colorHex: v.colorHex,
      stock: v.stock,
    })),
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <ProductGallery images={serialized.images} productName={serialized.name} />

        {/* Details */}
        <ProductDetail product={serialized} />
      </div>

      {/* Description */}
      {serialized.description && (
        <div className="mt-12 border-t border-border pt-8 max-w-3xl">
          <h2 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-4">
            Descripcion
          </h2>
          <div className="text-sm text-cream/70 leading-relaxed whitespace-pre-line">
            {serialized.description}
          </div>
        </div>
      )}
    </div>
  )
}
