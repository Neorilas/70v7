export const dynamic = "force-dynamic"

import { prisma } from "@/lib/db"
import { notFound } from "next/navigation"
import { BlogImage } from "@/components/store/BlogImage"
import type { Metadata } from "next"
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/JsonLd"
import { blogArticleJsonLd } from "@/components/seo/JsonLd"

interface Props {
  params: Promise<{ slug: string }>
}

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const now = new Date()
  const post = await prisma.blogPost.findFirst({
    where: {
      slug,
      OR: [{ published: true }, { scheduledAt: { lte: now } }],
    },
    select: { title: true, excerpt: true, seoTitle: true, seoDescription: true, coverImage: true },
  })

  if (!post) return { title: "Artículo no encontrado" }

  const title = post.seoTitle || post.title
  const desc = post.seoDescription || post.excerpt || `${post.title} — Blog 70v7`

  return {
    title,
    description: desc,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: `${title} | 70v7`,
      description: desc,
      type: "article",
      url: `${BASE}/blog/${slug}`,
      images: post.coverImage ? [{ url: post.coverImage.startsWith("http") ? post.coverImage : `${BASE}${post.coverImage}`, alt: post.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | 70v7`,
      description: desc,
      images: post.coverImage ? [post.coverImage.startsWith("http") ? post.coverImage : `${BASE}${post.coverImage}`] : [],
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const now = new Date()

  const post = await prisma.blogPost.findFirst({
    where: {
      slug,
      OR: [{ published: true }, { scheduledAt: { lte: now } }],
    },
  })

  if (!post) notFound()

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <JsonLd data={blogArticleJsonLd({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        coverImage: post.coverImage,
        publishedAt: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
        updatedAt: post.updatedAt.toISOString(),
      })} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Inicio", url: BASE },
        { name: "Blog", url: `${BASE}/blog` },
        { name: post.title, url: `${BASE}/blog/${post.slug}` },
      ])} />

      {/* Breadcrumbs */}
      <nav aria-label="Migas de pan" className="mb-6 text-sm text-cream/50">
        <ol className="flex flex-wrap gap-1 items-center">
          <li><a href="/" className="hover:text-gold transition-colors">Inicio</a></li>
          <li className="mx-1">/</li>
          <li><a href="/blog" className="hover:text-gold transition-colors">Blog</a></li>
          <li className="mx-1">/</li>
          <li className="text-cream/80">{post.title}</li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-8">
        {post.tags && (
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.split(",").map((tag) => (
              <span key={tag.trim()} className="text-[10px] font-cinzel uppercase tracking-wider text-gold bg-gold/10 px-2 py-0.5">
                {tag.trim()}
              </span>
            ))}
          </div>
        )}
        <h1 className="font-cinzel text-2xl md:text-3xl tracking-wider text-cream mb-3">
          {post.title}
        </h1>
        <time className="text-xs text-muted font-mono">
          {post.publishedAt
            ? new Date(post.publishedAt).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })
            : new Date(post.createdAt).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}
        </time>
      </header>

      {/* Cover image */}
      {post.coverImage && (
        <div className="relative aspect-[16/9] mb-8 overflow-hidden border border-border">
          <BlogImage
            src={post.coverImage}
            alt={post.title}
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Content */}
      <article
        className="prose prose-sm max-w-none
          prose-headings:font-cinzel prose-headings:text-cream prose-headings:tracking-wider
          prose-p:text-cream/70 prose-p:font-crimson prose-p:leading-relaxed
          prose-a:text-gold prose-a:no-underline hover:prose-a:underline
          prose-strong:text-cream
          prose-blockquote:border-gold prose-blockquote:text-cream/60
          prose-li:text-cream/70 prose-li:font-crimson
          prose-img:border prose-img:border-border"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* Back link */}
      <div className="mt-12 pt-8 border-t border-border">
        <a href="/blog" className="text-sm text-gold font-cinzel tracking-wider uppercase hover:text-gold-muted transition-colors">
          &larr; Volver al blog
        </a>
      </div>
    </div>
  )
}
