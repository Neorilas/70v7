export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Colecciones — Ropa Católica 70v7",
  description: "Explora todas las colecciones de 70v7. Ropa católica con estética friki. Encuentra tu estilo entre nuestras líneas únicas.",
  alternates: { canonical: "/colecciones" },
  openGraph: {
    title: "Colecciones — Ropa Católica | 70v7",
    description: "Explora todas las colecciones de 70v7. Ropa católica con estética friki.",
  },
}

export default async function ColeccionesPage() {
  const collections = await prisma.collection.findMany({
    where: { active: true },
    include: {
      _count: { select: { products: { where: { active: true } } } },
    },
    orderBy: { sortOrder: "asc" },
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-8">
        Colecciones
      </h1>

      {collections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent" />
              <div className="absolute bottom-6 left-6">
                <h2 className="font-cinzel text-xl font-bold text-cream tracking-wider group-hover:text-gold transition-colors mb-1">
                  {col.name}
                </h2>
                {col.description && (
                  <p className="text-xs text-cream/50 max-w-sm">{col.description}</p>
                )}
                <p className="text-xs text-muted mt-2">
                  {col._count.products} {col._count.products === 1 ? "producto" : "productos"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-muted text-lg">No hay colecciones disponibles</p>
        </div>
      )}
    </div>
  )
}
