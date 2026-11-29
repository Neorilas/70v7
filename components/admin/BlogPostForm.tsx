"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { slugify } from "@/lib/utils"

interface BlogPostFormProps {
  postId?: number
}

export function BlogPostForm({ postId }: BlogPostFormProps) {
  const router = useRouter()
  const isEditing = !!postId

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [content, setContent] = useState("")
  const [coverImage, setCoverImage] = useState("")
  const [tags, setTags] = useState("")
  const [seoTitle, setSeoTitle] = useState("")
  const [seoDescription, setSeoDescription] = useState("")
  const [published, setPublished] = useState(false)
  const [publishedAt, setPublishedAt] = useState("")
  const [autoSlug, setAutoSlug] = useState(!isEditing)

  useEffect(() => {
    if (isEditing) {
      fetch(`/api/admin/blog/${postId}`)
        .then((r) => r.json())
        .then((data) => {
          setTitle(data.title)
          setSlug(data.slug)
          setExcerpt(data.excerpt || "")
          setContent(data.content || "")
          setCoverImage(data.coverImage || "")
          setTags(data.tags || "")
          setSeoTitle(data.seoTitle || "")
          setSeoDescription(data.seoDescription || "")
          setPublished(data.published)
          setPublishedAt(data.publishedAt ? data.publishedAt.slice(0, 16) : "")
          setLoading(false)
        })
    }
  }, [isEditing, postId])

  useEffect(() => {
    if (autoSlug && title) {
      setSlug(slugify(title))
    }
  }, [title, autoSlug])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append("file", file)
    formData.append("slug", slug || "blog")

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    })

    if (res.ok) {
      const data = await res.json()
      setCoverImage(data.url)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const body = {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      coverImage: coverImage || null,
      tags: tags || null,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      published,
      publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
    }

    const url = isEditing ? `/api/admin/blog/${postId}` : "/api/admin/blog"
    const method = isEditing ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      router.push("/admin/blog")
    } else {
      const err = await res.json()
      alert(err.error || "Error al guardar")
    }

    setSaving(false)
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este post? Esta acción no se puede deshacer.")) return

    const res = await fetch(`/api/admin/blog/${postId}`, { method: "DELETE" })
    if (res.ok) {
      router.push("/admin/blog")
    }
  }

  if (loading) {
    return <p className="text-muted font-crimson">Cargando post...</p>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {/* Datos básicos */}
      <div className="bg-surface border border-border p-6 space-y-4">
        <h2 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
          Datos del post
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Título *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">
              Slug{" "}
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setAutoSlug(!autoSlug)}
                  className="text-gold text-[10px]"
                >
                  ({autoSlug ? "auto" : "manual"})
                </button>
              )}
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => {
                setAutoSlug(false)
                setSlug(e.target.value)
              }}
              required
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Extracto</label>
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            placeholder="Resumen corto para el listado del blog"
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Contenido *</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={15}
            required
            placeholder="Escribe el contenido del post (HTML permitido)"
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-y"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Tags (separados por coma)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="fe, cultura pop, camisetas"
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
          />
        </div>

        {/* Imagen de portada */}
        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Imagen de portada</label>
          <div className="flex items-center gap-4">
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="/images/blog/..."
              className="flex-1 bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
            <label className="px-4 py-2 bg-gold/10 border border-gold text-gold text-xs font-cinzel tracking-wider uppercase cursor-pointer hover:bg-gold/20 transition-colors">
              Subir
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>
          {coverImage && (
            <img src={coverImage} alt="Portada" className="mt-2 max-h-40 object-cover border border-border" />
          )}
        </div>

        {/* Estado */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="accent-gold"
            />
            <span className="text-sm text-cream font-crimson">Publicado</span>
          </label>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Fecha de publicación</label>
            <input
              type="datetime-local"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* SEO */}
      <div className="bg-surface border border-border p-6">
        <details className="space-y-3">
          <summary className="font-cinzel text-xs font-bold text-gold uppercase tracking-wider cursor-pointer">
            SEO (opcional)
          </summary>
          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">
                Título SEO <span className="text-cream/40">({seoTitle.length}/70)</span>
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={70}
                placeholder={title || "Se usará el título del post"}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">
                Meta descripción <span className="text-cream/40">({seoDescription.length}/160)</span>
              </label>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                maxLength={160}
                rows={2}
                placeholder={excerpt || "Se usará el extracto"}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
              />
            </div>
          </div>
        </details>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="bg-gold text-bg px-6 py-3 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
        >
          {saving ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear post"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/blog")}
          className="px-6 py-3 text-sm font-crimson text-muted hover:text-cream transition-colors"
        >
          Cancelar
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            className="ml-auto px-4 py-2 text-sm font-crimson text-crimson hover:text-red-400 transition-colors"
          >
            Eliminar post
          </button>
        )}
      </div>
    </form>
  )
}
