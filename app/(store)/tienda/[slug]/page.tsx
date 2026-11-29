export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ProductGallery } from "@/components/store/ProductGallery"
import { ProductDetail } from "./ProductDetail"
import { ProductCard } from "@/components/store/ProductCard"
import { getRelatedProducts } from "@/lib/related-products"
import { JsonLd, productJsonLd, breadcrumbJsonLd } from "@/components/seo/JsonLd"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug, active: true },
    select: { name: true, shortDesc: true, seoTitle: true, seoDescription: true, images: { where: { isMain: true }, take: 1 } },
  })

  if (!product) return { title: "Producto no encontrado" }

  const title = product.seoTitle || product.name
  const desc = product.seoDescription || product.shortDesc || `${product.name} — Ropa católica con estética friki. Compra online en 70v7.`
  const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"
  return {
    title,
    description: desc,
    alternates: { canonical: `/tienda/${slug}` },
    openGraph: {
      title: `${title} | 70v7`,
      description: desc,
      type: "website",
      url: `${BASE}/tienda/${slug}`,
      images: product.images[0]?.url ? [{ url: product.images[0].url, alt: product.name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | 70v7`,
      description: desc,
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

  const relatedProducts = await getRelatedProducts(product.id, product.collectionId)

  const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)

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
      <JsonLd data={productJsonLd({
        name: product.name,
        description: product.description,
        slug: product.slug,
        price: Number(product.price),
        comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
        image: product.images[0]?.url || null,
        inStock: totalStock > 0,
        sku: product.sku,
        collection: product.collection?.name || null,
      })} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Inicio", url: BASE },
        { name: "Tienda", url: `${BASE}/tienda` },
        ...(product.collection ? [{ name: product.collection.name, url: `${BASE}/colecciones/${product.collection.slug}` }] : []),
        { name: product.name, url: `${BASE}/tienda/${product.slug}` },
      ])} />

      <nav aria-label="Migas de pan" className="mb-6 text-sm text-cream/50">
        <ol className="flex flex-wrap gap-1 items-center" itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <a href="/" itemProp="item" className="hover:text-gold transition-colors"><span itemProp="name">Inicio</span></a>
            <meta itemProp="position" content="1" />
          </li>
          <li className="mx-1">/</li>
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <a href="/tienda" itemProp="item" className="hover:text-gold transition-colors"><span itemProp="name">Tienda</span></a>
            <meta itemProp="position" content="2" />
          </li>
          {product.collection && (
            <>
              <li className="mx-1">/</li>
              <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                <a href={`/colecciones/${product.collection.slug}`} itemProp="item" className="hover:text-gold transition-colors"><span itemProp="name">{product.collection.name}</span></a>
                <meta itemProp="position" content="3" />
              </li>
            </>
          )}
          <li className="mx-1">/</li>
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span itemProp="name" className="text-cream/80">{product.name}</span>
            <meta itemProp="position" content={product.collection ? "4" : "3"} />
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <ProductGallery images={serialized.images} productName={serialized.name} />

        {/* Details */}
        <ProductDetail product={serialized} />
      </div>

      {/* Description */}
      {serialized.description && (
        <article className="mt-12 border-t border-border pt-8 max-w-3xl">
          <h2 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-4">
            Descripción
          </h2>
          <div className="text-sm text-cream/70 leading-relaxed space-y-3">
            {serialized.description.split(/\n\n+/).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </article>
      )}

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-cinzel text-2xl tracking-widest uppercase text-center mb-2">
            También te puede gustar
          </h2>
          <div className="flex justify-center mb-8">
            <span className="block w-12 h-px bg-gold" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard
                key={rp.id}
                productId={rp.id}
                slug={rp.slug}
                name={rp.name}
                price={Number(rp.price)}
                comparePrice={rp.comparePrice ? Number(rp.comparePrice) : null}
                mainImage={rp.images[0]?.url ?? null}
                totalStock={rp.variants.reduce((s, v) => s + v.stock, 0)}
                collection={rp.collection}
                variants={rp.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, colorHex: v.colorHex, stock: v.stock }))}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
