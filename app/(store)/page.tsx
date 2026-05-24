export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { HeroSlider } from "@/components/store/HeroSlider"
import { ProductCard } from "@/components/store/ProductCard"
import Link from "next/link"
import Image from "next/image"

export default async function HomePage() {
  const [heroes, featuredProducts, collections] = await Promise.all([
    prisma.hero.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.product.findMany({
      where: { active: true, isFeatured: true },
      include: {
        images: { where: { isMain: true }, take: 1 },
        variants: { where: { active: true }, select: { stock: true } },
        collection: { select: { name: true, slug: true } },
      },
      orderBy: { sortOrder: "asc" },
      take: 8,
    }),
    prisma.collection.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
  ])

  const heroSlides = heroes.map((h) => ({
    id: h.id,
    title: h.title,
    subtitle: h.subtitle,
    ctaText: h.ctaText,
    ctaUrl: h.ctaUrl,
    imageUrl: h.imageUrl,
    bgColor: h.bgColor,
  }))

  const products = featuredProducts.map((p) => ({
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
      {/* Hero */}
      {heroSlides.length > 0 ? (
        <HeroSlider slides={heroSlides} />
      ) : (
        <section className="h-[50vh] min-h-[300px] flex items-center justify-center bg-surface">
          <div className="text-center">
            <h1 className="font-cinzel text-4xl md:text-6xl font-bold text-gold tracking-[0.15em] mb-3">
              70V7
            </h1>
            <p className="text-cream/60 text-lg">Hasta 70 veces 7</p>
          </div>
        </section>
      )}

      {/* Featured products */}
      {products.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-cinzel text-xl tracking-widest uppercase text-cream">
              Destacados
            </h2>
            <Link
              href="/tienda"
              className="text-xs font-cinzel tracking-widest uppercase text-muted hover:text-gold transition-colors"
            >
              Ver todo &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} {...p} />
            ))}
          </div>
        </section>
      )}

      {/* Collections */}
      {collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <h2 className="font-cinzel text-xl tracking-widest uppercase text-cream mb-8">
            Colecciones
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {collections.map((col) => (
              <Link
                key={col.id}
                href={`/colecciones/${col.slug}`}
                className="group relative aspect-[16/9] bg-surface overflow-hidden"
              >
                {col.imageUrl && (
                  <Image
                    src={col.imageUrl}
                    alt={col.name}
                    fill
                    className="object-cover opacity-50 group-hover:opacity-70 group-hover:scale-105 transition-all duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <h3 className="font-cinzel text-lg font-bold text-cream tracking-wider group-hover:text-gold transition-colors">
                    {col.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
