"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { slugify } from "@/lib/utils"
import { MarkdownEditor } from "./MarkdownEditor"
import { TagSelector } from "./TagSelector"

type PublishMode = "draft" | "now" | "schedule"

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
  const [publishMode, setPublishMode] = useState<PublishMode>("draft")
  const [publishedAt, setPublishedAt] = useState("")
  const [scheduledAt, setScheduledAt] = useState("")
  const [autoSlug, setAutoSlug] = useState(!isEditing)
  const [existingTags, setExistingTags] = useState<string[]>([])

  useEffect(() => {
    fetch("/api/admin/blog/tags")
      .then((r) => r.json())
      .then((data) => setExistingTags(data.tags || []))
      .catch(() => {})
  }, [])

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
          setPublishedAt(data.publishedAt ? data.publishedAt.slice(0, 16) : "")
          setScheduledAt(data.scheduledAt ? data.scheduledAt.slice(0, 16) : "")

          if (data.scheduledAt && !data.published) {
            setPublishMode("schedule")
          } else if (data.published) {
            setPublishMode("now")
          } else {
            setPublishMode("draft")
          }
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

    const now = new Date().toISOString()

    const body: Record<string, unknown> = {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      coverImage: coverImage || null,
      tags: tags || null,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      published: publishMode === "now",
      publishedAt:
        publishMode === "now"
          ? publishedAt
            ? new Date(publishedAt).toISOString()
            : now
          : publishedAt
            ? new Date(publishedAt).toISOString()
            : null,
      scheduledAt:
        publishMode === "schedule" && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null,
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
    <form onSubmit={handleSubmit} className="space-y-8 max-w-6xl">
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

        {/* Editor Markdown */}
        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Contenido * (Markdown)</label>
          <MarkdownEditor value={content} onChange={setContent} />
        </div>

        {/* Tags */}
        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Tags</label>
          <TagSelector value={tags} onChange={setTags} existingTags={existingTags} />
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

        {/* Programación de publicación */}
        <div className="space-y-3 pt-2 border-t border-border">
          <label className="text-xs text-muted font-crimson">Estado de publicación</label>
          <div className="flex flex-wrap gap-3">
            {(
              [
                { mode: "draft" as const, label: "Borrador", color: "text-muted border-border" },
                { mode: "now" as const, label: "Publicar ahora", color: "text-green-400 border-green-500/30" },
                { mode: "schedule" as const, label: "Programar", color: "text-amber-400 border-amber-500/30" },
              ] as const
            ).map(({ mode, label, color }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPublishMode(mode)}
                className={`px-4 py-2 text-xs font-cinzel uppercase tracking-wider border transition-colors ${
                  publishMode === mode
                    ? `${color} bg-white/5`
                    : "text-muted border-border hover:border-gold/30"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {publishMode === "now" && (
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">
                Fecha de publicación (opcional, por defecto ahora)
              </label>
              <input
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="w-full max-w-xs bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
              />
            </div>
          )}

          {publishMode === "schedule" && (
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">
                Fecha y hora de publicación programada *
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                required
                className="w-full max-w-xs bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
              />
              {scheduledAt && (
                <p className="text-xs text-amber-400 font-crimson">
                  Se publicará el{" "}
                  {new Date(scheduledAt).toLocaleDateString("es-ES", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          )}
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
          {saving
            ? "Guardando..."
            : publishMode === "schedule"
              ? "Programar publicación"
              : publishMode === "now"
                ? isEditing
                  ? "Guardar y publicar"
                  : "Publicar"
                : isEditing
                  ? "Guardar borrador"
                  : "Guardar como borrador"}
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
