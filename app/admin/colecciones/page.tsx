"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { slugify } from "@/lib/utils"

interface Collection {
  id: number
  slug: string
  name: string
  description: string | null
  imageUrl: string | null
  active: boolean
  sortOrder: number
  _count: { products: number }
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)

  const [newName, setNewName] = useState("")
  const [newSlug, setNewSlug] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newImageUrl, setNewImageUrl] = useState("")
  const [newActive, setNewActive] = useState(true)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function fetchCollections() {
    const res = await fetch("/api/admin/collections")
    setCollections(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    fetchCollections()
  }, [])

  async function handleUploadImage(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)

    const formData = new FormData()
    formData.set("slug", newSlug || slugify(newName) || "coleccion")
    formData.append("files", files[0])

    const res = await fetch("/api/admin/upload", { method: "POST", body: formData })
    if (res.ok) {
      const { urls } = await res.json()
      setNewImageUrl(urls[0])
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ""
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    const res = await fetch("/api/admin/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        slug: newSlug || slugify(newName),
        description: newDescription || undefined,
        imageUrl: newImageUrl || undefined,
        active: newActive,
      }),
    })
    if (res.ok) {
      setNewName("")
      setNewSlug("")
      setNewDescription("")
      setNewImageUrl("")
      setNewActive(true)
      setShowCreate(false)
      fetchCollections()
    }
    setCreating(false)
  }

  async function handleDelete(collection: Collection) {
    if (collection._count.products > 0) {
      alert("No se puede eliminar una colección con productos asociados.")
      return
    }
    if (!confirm(`¿Eliminar la colección "${collection.name}"?`)) return

    const res = await fetch(`/api/admin/collections/${collection.id}`, { method: "DELETE" })
    if (res.ok) fetchCollections()
  }

  function resetCreate() {
    setShowCreate(false)
    setNewName("")
    setNewSlug("")
    setNewDescription("")
    setNewImageUrl("")
    setNewActive(true)
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-cinzel text-2xl font-bold text-cream">Colecciones</h1>
        <button
          onClick={() => (showCreate ? resetCreate() : setShowCreate(true))}
          className="bg-gold text-bg px-4 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors"
        >
          {showCreate ? "Cancelar" : "+ Nueva colección"}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-surface border border-border p-6 mb-6 space-y-4 max-w-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Nombre *</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value)
                  setNewSlug(slugify(e.target.value))
                }}
                required
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Slug</label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Descripción</label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={3}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Imagen de portada</label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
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
            {newImageUrl && (
              <img src={newImageUrl} alt="Preview" className="mt-2 w-32 h-20 object-cover border border-border" />
            )}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={newActive}
              onChange={(e) => setNewActive(e.target.checked)}
              className="accent-gold"
            />
            <span className="text-sm text-cream font-crimson">Activa</span>
          </label>

          <button
            type="submit"
            disabled={creating}
            className="bg-gold text-bg px-6 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
          >
            {creating ? "Creando..." : "Crear colección"}
          </button>
        </form>
      )}

      <div className="bg-surface border border-border">
        {loading ? (
          <p className="px-5 py-8 text-center text-muted font-crimson">Cargando...</p>
        ) : collections.length === 0 ? (
          <p className="px-5 py-8 text-center text-muted font-crimson">No hay colecciones todavía</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted font-crimson">
                <th className="px-5 py-3 font-normal">Imagen</th>
                <th className="px-5 py-3 font-normal">Nombre</th>
                <th className="px-5 py-3 font-normal">Slug</th>
                <th className="px-5 py-3 font-normal text-right">Productos</th>
                <th className="px-5 py-3 font-normal text-center">Activa</th>
                <th className="px-5 py-3 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {collections.map((col) => (
                <tr key={col.id} className="border-b border-border last:border-0 hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3">
                    {col.imageUrl ? (
                      <img
                        src={col.imageUrl}
                        alt={col.name}
                        className="w-10 h-10 object-cover bg-bg"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-bg border border-border flex items-center justify-center text-muted text-xs">
                        —
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3 font-crimson text-cream">{col.name}</td>
                  <td className="px-5 py-3 font-mono text-muted text-xs">{col.slug}</td>
                  <td className="px-5 py-3 text-right font-mono text-cream/60">{col._count.products}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`text-xs font-mono ${col.active ? "text-green-400" : "text-muted"}`}>
                      {col.active ? "Sí" : "No"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right space-x-3">
                    <Link
                      href={`/admin/colecciones/${col.id}`}
                      className="text-xs text-gold hover:underline font-crimson"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => handleDelete(col)}
                      className="text-xs text-muted hover:text-crimson font-crimson transition-colors"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
