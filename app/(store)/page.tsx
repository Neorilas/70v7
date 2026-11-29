export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { HeroSlider } from "@/components/store/HeroSlider"
import { ProductCard } from "@/components/store/ProductCard"
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/components/seo/JsonLd"
import Link from "next/link"
import Image from "next/image"

export default async function HomePage() {
  const [heroes, featuredProducts, collections] = await Promise.all([
    prisma.hero.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.product.findMany({
      where: {
        active: true,
        collection: { slug: "70v7" },
      },
      include: {
        images: { where: { isMain: true }, take: 1 },
        variants: { where: { active: true }, select: { id: true, size: true, color: true, colorHex: true, stock: true } },
        collection: { select: { name: true, slug: true } },
      },
    }),
    prisma.collection.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
  ])

  const shuffled = featuredProducts.sort(() => Math.random() - 0.5).slice(0, 4)

  const heroSlides = heroes.map((h) => ({
    id: h.id,
    title: h.title,
    subtitle: h.subtitle,
    ctaText: h.ctaText,
    ctaUrl: h.ctaUrl,
    imageUrl: h.imageUrl,
    bgColor: h.bgColor,
  }))

  const products = shuffled.map((p) => ({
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

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />

      {/* Hero */}
      {heroSlides.length > 0 ? (
        <HeroSlider slides={heroSlides} />
      ) : (
        <section className="relative h-[80vh] min-h-[500px] max-h-[800px] flex items-center overflow-hidden">
          <div className="absolute inset-0 hero-gradient" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/50 to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-gold/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-gold/8 rounded-full" />
          <div className="relative z-10 max-w-7xl mx-auto px-4">
            <div className="max-w-2xl">
              <h1 className="font-cinzel text-5xl md:text-7xl lg:text-8xl font-bold text-cream tracking-[0.15em] mb-4 animate-fade-in-up leading-[1.1]">
                70V7
              </h1>
              <p className="text-lg md:text-xl text-cream/60 mb-8 max-w-xl leading-relaxed animate-fade-in-up-delay">
                Hasta 70 veces 7 — Moda con propósito
              </p>
              <Link
                href="/tienda"
                className="animate-fade-in-up-delay-2 inline-block border-2 border-gold text-gold px-10 py-4 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition-all duration-300"
              >
                Explorar colección
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Brand values */}
      <section className="border-y border-border/50 bg-surface/30">
        <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-gold/20 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-gold" strokeWidth="1.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-2">Moda con propósito</h3>
            <p className="text-sm text-cream/50 leading-relaxed">Cada prenda lleva un mensaje de fe y esperanza</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-gold/20 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-gold" strokeWidth="1.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-2">Calidad premium</h3>
            <p className="text-sm text-cream/50 leading-relaxed">Materiales seleccionados para prendas que perduran</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-gold/20 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-gold" strokeWidth="1.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-2">Envío península</h3>
            <p className="text-sm text-cream/50 leading-relaxed">Gratis a partir de 60€ en península y Baleares</p>
          </div>
        </div>
      </section>

      {/* Featured products */}
      {products.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-cinzel text-2xl tracking-widest uppercase text-cream">
                Destacados
              </h2>
              <div className="w-12 h-0.5 bg-gold/40 mt-3" />
            </div>
            <Link
              href="/tienda"
              className="text-xs font-cinzel tracking-widest uppercase text-muted hover:text-gold transition-colors border border-border px-4 py-2 hover:border-gold/30"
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
        <section className="max-w-7xl mx-auto px-4 pb-20">
          <div className="mb-10">
            <h2 className="font-cinzel text-2xl tracking-widest uppercase text-cream">
              Colecciones
            </h2>
            <div className="w-12 h-0.5 bg-gold/40 mt-3" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {collections.map((col, i) => (
              <Link
                key={col.id}
                href={`/colecciones/${col.slug}`}
                className="group relative aspect-[16/9] overflow-hidden rounded-sm"
              >
                {col.imageUrl ? (
                  <Image
                    src={col.imageUrl}
                    alt={col.name}
                    fill
                    className="object-cover opacity-50 group-hover:opacity-70 group-hover:scale-105 transition-all duration-700"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className={`absolute inset-0 collection-gradient-${(i % 5) + 1} group-hover:scale-105 transition-transform duration-700`} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
                <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/20 transition-all duration-500" />
                <div className="absolute bottom-5 left-5">
                  <h3 className="font-cinzel text-lg font-bold text-cream tracking-wider group-hover:text-gold transition-colors duration-300">
                    {col.name}
                  </h3>
                  <div className="w-0 group-hover:w-8 h-0.5 bg-gold/60 transition-all duration-500 mt-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
