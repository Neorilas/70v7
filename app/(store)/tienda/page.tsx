export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { ProductCard } from "@/components/store/ProductCard"
import { TiendaSearch } from "./TiendaSearch"
import Link from "next/link"
import type { Metadata } from "next"

interface Props {
  searchParams: Promise<{ collection?: string; page?: string; search?: string }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  const hasFilters = params.collection || params.search

  return {
    title: "Tienda — Camisetas Católicas",
    description: "Explora nuestra colección de camisetas católicas con estética friki. Diseños únicos que mezclan fe y cultura pop. Envío gratis desde 60 €.",
    alternates: { canonical: "/tienda" },
    openGraph: {
      title: "Tienda — Camisetas Católicas | 70v7",
      description: "Explora nuestra colección de camisetas católicas con estética friki. Diseños únicos que mezclan fe y cultura pop.",
    },
    ...(hasFilters && { robots: { index: false, follow: true } }),
  }
}

export default async function TiendaPage({ searchParams }: Props) {
  const params = await searchParams
  const collectionSlug = params.collection
  const page = parseInt(params.page || "1")
  const search = params.search
  const limit = 12

  const where: Record<string, unknown> = { active: true }
  if (collectionSlug) {
    where.collection = { slug: collectionSlug }
  }
  if (search) {
    where.name = { contains: search.slice(0, 100), mode: "insensitive" }
  }

  const [products, total, collections] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { where: { isMain: true }, take: 1 },
        variants: { where: { active: true }, select: { id: true, size: true, color: true, colorHex: true, stock: true } },
        collection: { select: { name: true, slug: true } },
      },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
    prisma.collection.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
  ])

  const totalPages = Math.ceil(total / limit)

  const mapped = products.map((p) => ({
    productId: p.id,
    slug: p.slug,
    name: p.name,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    mainImage: p.images[0]?.url || null,
    totalStock: p.variants.reduce((sum, v) => sum + v.stock, 0),
    collection: p.collection,
    variants: p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, colorHex: v.colorHex, stock: v.stock })),
  }))

  function buildUrl(overrides: Record<string, string | undefined>) {
    const base: Record<string, string> = {}
    if (collectionSlug) base.collection = collectionSlug
    if (search) base.search = search
    const merged = { ...base, ...overrides }
    const clean = Object.fromEntries(
      Object.entries(merged).filter(([, v]) => v !== undefined)
    )
    const qs = new URLSearchParams(clean as Record<string, string>).toString()
    return `/tienda${qs ? `?${qs}` : ""}`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-2">
          Tienda
        </h1>
        <p className="text-sm text-muted">
          {total} {total === 1 ? "producto" : "productos"}
        </p>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <TiendaSearch />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href="/tienda"
          className={`px-4 py-2 text-xs font-cinzel tracking-wider uppercase border transition-colors ${
            !collectionSlug
              ? "border-gold bg-gold text-bg"
              : "border-border text-muted hover:border-gold hover:text-gold"
          }`}
        >
          Todos
        </Link>
        {collections.map((col) => (
          <Link
            key={col.id}
            href={buildUrl({ collection: col.slug, page: undefined })}
            className={`px-4 py-2 text-xs font-cinzel tracking-wider uppercase border transition-colors ${
              collectionSlug === col.slug
                ? "border-gold bg-gold text-bg"
                : "border-border text-muted hover:border-gold hover:text-gold"
            }`}
          >
            {col.name}
          </Link>
        ))}
      </div>

      {/* Products grid */}
      {mapped.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {mapped.map((p) => (
            <ProductCard key={p.productId} {...p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          {search ? (
            <>
              <p className="text-cream text-lg mb-2">
                No encontramos productos para &laquo;{search}&raquo;
              </p>
              <p className="text-muted text-sm mb-6">
                Prueba con otra búsqueda o explora todas las colecciones.
              </p>
              <Link
                href="/tienda"
                className="inline-block px-6 py-2.5 border border-gold text-gold text-xs font-cinzel tracking-widest uppercase hover:bg-gold hover:text-bg transition-colors"
              >
                Ver todos los productos
              </Link>
            </>
          ) : (
            <p className="text-muted text-lg">No se encontraron productos</p>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          {page > 1 && (
            <Link
              href={buildUrl({ page: String(page - 1) })}
              className="px-4 py-2 border border-border text-sm text-muted hover:border-gold hover:text-gold transition-colors"
            >
              &larr; Anterior
            </Link>
          )}
          <span className="px-4 py-2 text-sm text-muted font-mono">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={buildUrl({ page: String(page + 1) })}
              className="px-4 py-2 border border-border text-sm text-muted hover:border-gold hover:text-gold transition-colors"
            >
              Siguiente &rarr;
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
