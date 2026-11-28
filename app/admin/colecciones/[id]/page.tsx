"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"

export default function EditCollectionPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [description, setDescription] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [active, setActive] = useState(true)

  useEffect(() => {
    fetch(`/api/admin/collections`)
      .then((r) => r.json())
      .then((collections) => {
        const col = collections.find((c: { id: number }) => c.id === parseInt(params.id as string))
        if (col) {
          setName(col.name)
          setSlug(col.slug)
          setDescription(col.description || "")
          setImageUrl(col.imageUrl || "")
          setActive(col.active)
        }
        setLoading(false)
      })
  }, [params.id])

  async function handleUploadImage(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)

    const formData = new FormData()
    formData.set("slug", slug || "coleccion")
    formData.append("files", files[0])

    const res = await fetch("/api/admin/upload", { method: "POST", body: formData })
    if (res.ok) {
      const { urls } = await res.json()
      setImageUrl(urls[0])
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ""
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const res = await fetch(`/api/admin/collections/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        description: description || null,
        imageUrl: imageUrl || null,
        active,
      }),
    })

    if (res.ok) {
      router.push("/admin/colecciones")
    }
    setSaving(false)
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar la colección "${name}"? Esta acción no se puede deshacer.`)) return

    const res = await fetch(`/api/admin/collections/${params.id}`, { method: "DELETE" })
    if (res.ok) {
      router.push("/admin/colecciones")
    } else {
      const data = await res.json()
      alert(data.error || "Error al eliminar")
    }
  }

  if (loading) {
    return <p className="text-muted font-crimson">Cargando colección...</p>
  }

  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.back()}
          className="text-muted hover:text-cream transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
        </button>
        <h1 className="font-cinzel text-2xl font-bold text-cream">Editar colección</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface border border-border p-6 space-y-4 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Descripción</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Imagen de portada</label>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/colecciones/ejemplo.jpg"
              className="flex-1 bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson placeholder:text-muted focus:border-gold focus:outline-none"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="text-xs text-gold hover:text-gold-muted font-crimson transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {uploading ? "Subiendo..." : "Subir imagen"}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => handleUploadImage(e.target.files)}
            className="hidden"
          />
          {imageUrl && (
            <img src={imageUrl} alt="Preview" className="mt-2 w-32 h-20 object-cover border border-border" />
          )}
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="accent-gold"
          />
          <span className="text-sm text-cream font-crimson">Activa</span>
        </label>

        <div className="flex items-center gap-4 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="bg-gold text-bg px-6 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/colecciones")}
            className="px-4 py-2 text-sm font-crimson text-muted hover:text-cream transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="ml-auto px-4 py-2 text-sm font-crimson text-crimson hover:text-red-400 transition-colors"
          >
            Eliminar colección
          </button>
        </div>
      </form>
    </>
  )
}
