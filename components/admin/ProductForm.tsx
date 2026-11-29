"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { slugify } from "@/lib/utils"
import { VariantEditor, type Variant } from "./VariantEditor"
import { ImageUploader, type ProductImage } from "./ImageUploader"

interface Collection {
  id: number
  name: string
}

interface ProductFormProps {
  productId?: number
}

export function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter()
  const isEditing = !!productId

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [collections, setCollections] = useState<Collection[]>([])

  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [description, setDescription] = useState("")
  const [shortDesc, setShortDesc] = useState("")
  const [seoTitle, setSeoTitle] = useState("")
  const [seoDescription, setSeoDescription] = useState("")
  const [price, setPrice] = useState("")
  const [comparePrice, setComparePrice] = useState("")
  const [sku, setSku] = useState("")
  const [collectionId, setCollectionId] = useState<string>("")
  const [isFeatured, setIsFeatured] = useState(false)
  const [active, setActive] = useState(true)
  const [variants, setVariants] = useState<Variant[]>([])
  const [images, setImages] = useState<ProductImage[]>([])
  const [autoSlug, setAutoSlug] = useState(!isEditing)

  useEffect(() => {
    fetch("/api/admin/collections")
      .then((r) => r.json())
      .then((data) => setCollections(data))
  }, [])

  useEffect(() => {
    if (isEditing) {
      fetch(`/api/admin/products/${productId}`)
        .then((r) => r.json())
        .then((data) => {
          setName(data.name)
          setSlug(data.slug)
          setDescription(data.description || "")
          setShortDesc(data.shortDesc || "")
          setSeoTitle(data.seoTitle || "")
          setSeoDescription(data.seoDescription || "")
          setPrice(data.price.toString())
          setComparePrice(data.comparePrice?.toString() || "")
          setSku(data.sku || "")
          setCollectionId(data.collectionId?.toString() || "")
          setIsFeatured(data.isFeatured)
          setActive(data.active)
          setVariants(
            data.variants.map((v: Variant & { id: number }) => ({
              id: v.id,
              size: v.size || "",
              color: v.color || "",
              colorHex: v.colorHex || "",
              sku: v.sku || "",
              stock: v.stock,
              active: v.active,
            }))
          )
          setImages(
            data.images.map((i: ProductImage & { id: number }) => ({
              id: i.id,
              url: i.url,
              altText: i.altText || "",
              position: i.position,
              isMain: i.isMain,
            }))
          )
          setLoading(false)
        })
    }
  }, [isEditing, productId])

  useEffect(() => {
    if (autoSlug && name) {
      setSlug(slugify(name))
    }
  }, [name, autoSlug])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const body = {
      name,
      slug,
      description: description || null,
      shortDesc: shortDesc || null,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      price: parseFloat(price),
      comparePrice: comparePrice ? parseFloat(comparePrice) : null,
      sku: sku || null,
      collectionId: collectionId ? parseInt(collectionId) : null,
      isFeatured,
      active,
      variants: variants.map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        size: v.size || null,
        color: v.color || null,
        colorHex: v.colorHex || null,
        sku: v.sku || null,
        stock: v.stock,
        active: v.active,
      })),
      images: images.map((img) => ({
        ...(img.id ? { id: img.id } : {}),
        url: img.url,
        altText: img.altText || null,
        position: img.position,
        isMain: img.isMain,
      })),
    }

    const url = isEditing ? `/api/admin/products/${productId}` : "/api/admin/products"
    const method = isEditing ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      router.push("/admin/productos")
    } else {
      const err = await res.json()
      alert(err.error || "Error al guardar")
    }

    setSaving(false)
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este producto? Esta acción no se puede deshacer.")) return

    const res = await fetch(`/api/admin/products/${productId}`, { method: "DELETE" })
    if (res.ok) {
      router.push("/admin/productos")
    }
  }

  if (loading) {
    return <p className="text-muted font-crimson">Cargando producto...</p>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {/* Basic info */}
      <div className="bg-surface border border-border p-6 space-y-4">
        <h2 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
          Datos básicos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Nombre *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
          <label className="text-xs text-muted font-crimson">Descripción corta</label>
          <textarea
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            rows={2}
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted font-crimson">Descripción completa</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
          />
        </div>

        {/* SEO */}
        <details className="border border-border p-4 space-y-3">
          <summary className="font-cinzel text-xs font-bold text-gold uppercase tracking-wider cursor-pointer">
            SEO (opcional)
          </summary>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">
              Título SEO <span className="text-cream/40">({seoTitle.length}/70)</span>
            </label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              maxLength={70}
              placeholder={name || "Se usará el nombre del producto"}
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
              placeholder={shortDesc || "Se usará la descripción corta"}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none resize-none"
            />
          </div>
        </details>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Precio (€) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Precio anterior (€)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={comparePrice}
              onChange={(e) => setComparePrice(e.target.value)}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">SKU</label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted font-crimson">Colección</label>
            <select
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
            >
              <option value="">Sin colección</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-6 pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-gold"
            />
            <span className="text-sm text-cream font-crimson">Activo</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="accent-gold"
            />
            <span className="text-sm text-cream font-crimson">Destacado</span>
          </label>
        </div>
      </div>

      {/* Variants */}
      <div className="bg-surface border border-border p-6">
        <VariantEditor variants={variants} onChange={setVariants} />
      </div>

      {/* Images */}
      <div className="bg-surface border border-border p-6">
        <ImageUploader images={images} onChange={setImages} slug={slug} />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="bg-gold text-bg px-6 py-3 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
        >
          {saving ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear producto"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/productos")}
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
            Eliminar producto
          </button>
        )}
      </div>
    </form>
  )
}
