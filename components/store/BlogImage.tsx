"use client"

import Image from "next/image"
import { useState } from "react"

interface BlogImageProps {
  src: string
  alt: string
  priority?: boolean
  className?: string
}

export function BlogImage({ src, alt, priority, className }: BlogImageProps) {
  const [error, setError] = useState(false)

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
      className={className}
      priority={priority}
      onError={() => setError(true)}
    />
  )
}
