"use client"

import Image from "next/image"
import { useState, useEffect } from "react"

interface BlogImageProps {
  src: string
  alt: string
  priority?: boolean
  className?: string
}

export function BlogImage({ src, alt, priority, className }: BlogImageProps) {
  const [error, setError] = useState(false)

  useEffect(() => setError(false), [src])

  if (error) {
    return (
      <div className="absolute inset-0 bg-gold/10 flex items-center justify-center">
        <span className="font-cinzel text-gold/40 text-4xl">70v7</span>
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      className={className}
      priority={priority}
      onError={() => setError(true)}
    />
  )
}
