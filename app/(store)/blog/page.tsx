export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import Link from "next/link"
import { BlogImage } from "@/components/store/BlogImage"
import type { Metadata } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export const metadata: Metadata = {
  title: "Blog — 70v7",
  description: "Artículos sobre fe, cultura pop y moda católica. El blog de 70v7.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog | 70v7",
    description: "Artículos sobre fe, cultura pop y moda católica.",
    url: `${BASE}/blog`,
  },
}

interface Props {
  searchParams: Promise<{ page?: string }>
}

export default async function BlogPage({ searchParams }: Props) {
  const params = await searchParams
  const page = parseInt(params.page || "1")
  const limit = 9

  const now = new Date()
  const where = {
    OR: [
      { published: true },
      { scheduledAt: { lte: now } },
    ],
  }

  const [posts, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.blogPost.count({ where }),
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl md:text-3xl tracking-widest uppercase text-cream mb-2">
          Blog
        </h1>
        <p className="text-sm text-muted">
          Fe, cultura pop y moda católica
        </p>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article key={post.id} className="group border border-border bg-surface hover:border-gold transition-colors">
              <Link href={`/blog/${post.slug}`}>
                {post.coverImage ? (
                  <div className="aspect-[16/9] relative overflow-hidden">
                    <BlogImage
                      src={post.coverImage}
                      alt={post.title}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/9] bg-gold/10 flex items-center justify-center">
                    <span className="font-cinzel text-gold/40 text-4xl">70v7</span>
                  </div>
                )}
                <div className="p-5">
                  {post.tags && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {post.tags.split(",").slice(0, 3).map((tag) => (
                        <span key={tag.trim()} className="text-[10px] font-cinzel uppercase tracking-wider text-gold">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                  <h2 className="font-cinzel text-sm font-bold text-cream tracking-wider uppercase mb-2 group-hover:text-gold transition-colors">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="text-xs text-muted font-crimson line-clamp-3 mb-3">
                      {post.excerpt}
                    </p>
                  )}
                  <time className="text-[10px] text-muted font-mono">
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })
                      : ""}
                  </time>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-muted text-lg font-crimson">Aún no hay artículos publicados</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          {page > 1 && (
            <Link
              href={`/blog?page=${page - 1}`}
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
              href={`/blog?page=${page + 1}`}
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
