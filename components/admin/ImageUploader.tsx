"use client"

import { useState, useRef } from "react"

export interface ProductImage {
  id?: number
  url: string
  altText: string
  position: number
  isMain: boolean
}

interface ImageUploaderProps {
  images: ProductImage[]
  onChange: (images: ProductImage[]) => void
  slug: string
}

export function ImageUploader({ images, onChange, slug }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0 || !slug) return
    setUploading(true)

    const formData = new FormData()
    formData.set("slug", slug)
    for (const file of Array.from(files)) {
      formData.append("files", file)
    }

    const res = await fetch("/api/admin/upload", { method: "POST", body: formData })
    if (res.ok) {
      const { urls } = await res.json()
      const newImages: ProductImage[] = urls.map((url: string, i: number) => ({
        url,
        altText: "",
        position: images.length + i,
        isMain: images.length === 0 && i === 0,
      }))
      onChange([...images, ...newImages])
    }

    setUploading(false)
    if (fileRef.current) fileRef.current.value = ""
  }

  function removeImage(index: number) {
    const updated = images.filter((_, i) => i !== index).map((img, i) => ({ ...img, position: i }))
    if (updated.length > 0 && !updated.some((img) => img.isMain)) {
      updated[0].isMain = true
    }
    onChange(updated)
  }

  function setMain(index: number) {
    const updated = images.map((img, i) => ({ ...img, isMain: i === index }))
    onChange(updated)
  }

  function moveImage(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= images.length) return
    const updated = [...images]
    const [moved] = updated.splice(fromIndex, 1)
    updated.splice(toIndex, 0, moved)
    onChange(updated.map((img, i) => ({ ...img, position: i })))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-cinzel text-sm font-bold text-cream uppercase tracking-wider">
          Imágenes
        </h3>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading || !slug}
          className="text-xs text-gold hover:text-gold-muted font-crimson transition-colors disabled:opacity-50"
        >
          {uploading ? "Subiendo..." : "+ Subir imágenes"}
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        onChange={(e) => handleUpload(e.target.files)}
        className="hidden"
      />

      {!slug && (
        <p className="text-xs text-muted font-crimson mb-2">
          Guarda el producto primero para poder subir imágenes.
        </p>
      )}

      {images.length === 0 ? (
        <div
          onClick={() => slug && fileRef.current?.click()}
          className="border border-dashed border-border p-8 text-center cursor-pointer hover:border-gold/50 transition-colors"
        >
          <p className="text-sm text-muted font-crimson">
            Arrastra o haz clic para subir imágenes
          </p>
          <p className="text-xs text-muted/60 mt-1 font-crimson">JPG, PNG, WebP o AVIF. Máx 10MB</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((image, index) => (
            <div
              key={index}
              className={`relative group border ${
                image.isMain ? "border-gold" : "border-border"
              } bg-bg`}
            >
              <img src={image.url} alt={image.altText || ""} className="w-full aspect-square object-cover" />

              {image.isMain && (
                <span className="absolute top-1 left-1 text-[9px] font-mono bg-gold text-bg px-1.5 py-0.5 uppercase">
                  Principal
                </span>
              )}

              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {!image.isMain && (
                  <button
                    type="button"
                    onClick={() => setMain(index)}
                    className="text-xs text-gold bg-bg/80 px-2 py-1 hover:bg-bg"
                  >
                    Principal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => moveImage(index, index - 1)}
                  disabled={index === 0}
                  className="text-cream bg-bg/80 px-1.5 py-1 hover:bg-bg disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(index, index + 1)}
                  disabled={index === images.length - 1}
                  className="text-cream bg-bg/80 px-1.5 py-1 hover:bg-bg disabled:opacity-30"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="text-crimson bg-bg/80 px-1.5 py-1 hover:bg-bg"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
