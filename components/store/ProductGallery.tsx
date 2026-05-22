"use client"

import { useState } from "react"
import Image from "next/image"

interface GalleryImage {
  id: number
  url: string
  altText: string | null
}

interface ProductGalleryProps {
  images: GalleryImage[]
  productName: string
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0)
  const [zoomed, setZoomed] = useState(false)

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-surface flex items-center justify-center text-muted/30">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      </div>
    )
  }

  const current = images[selected]

  return (
    <div>
      {/* Main image */}
      <div
        className="relative aspect-square bg-surface overflow-hidden cursor-zoom-in mb-3"
        onClick={() => setZoomed(true)}
      >
        <Image
          src={current.url}
          alt={current.altText || productName}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setSelected(i)}
              className={`relative w-16 h-16 shrink-0 bg-surface overflow-hidden border transition-colors ${
                i === selected ? "border-gold" : "border-border hover:border-muted"
              }`}
            >
              <Image
                src={img.url}
                alt={img.altText || `${productName} ${i + 1}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center cursor-zoom-out"
          onClick={() => setZoomed(false)}
        >
          <button
            className="absolute top-4 right-4 text-cream/60 hover:text-cream z-10"
            onClick={() => setZoomed(false)}
            aria-label="Cerrar"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
          <div className="relative w-[90vw] h-[90vh]">
            <Image
              src={current.url}
              alt={current.altText || productName}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
        </div>
      )}
    </div>
  )
}
