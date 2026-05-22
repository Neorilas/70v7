"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"

interface HeroSlide {
  id: number
  title: string | null
  subtitle: string | null
  ctaText: string | null
  ctaUrl: string | null
  imageUrl: string | null
  bgColor: string | null
}

interface HeroSliderProps {
  slides: HeroSlide[]
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0)

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % slides.length)
  }, [slides.length])

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + slides.length) % slides.length)
  }, [slides.length])

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(next, 6000)
    return () => clearInterval(timer)
  }, [next, slides.length])

  if (slides.length === 0) return null

  const slide = slides[current]

  return (
    <section className="relative w-full h-[70vh] min-h-[400px] max-h-[700px] overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{ backgroundColor: slide.bgColor || "#0A0A0A" }}
      >
        {slide.imageUrl && (
          <Image
            src={slide.imageUrl}
            alt={slide.title || ""}
            fill
            className="object-cover opacity-60"
            priority={current === 0}
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex flex-col justify-end pb-16">
        {slide.title && (
          <h1 className="font-cinzel text-3xl md:text-5xl lg:text-6xl font-bold text-cream tracking-wider mb-3 max-w-2xl">
            {slide.title}
          </h1>
        )}
        {slide.subtitle && (
          <p className="text-base md:text-lg text-cream/70 mb-6 max-w-xl leading-relaxed">
            {slide.subtitle}
          </p>
        )}
        {slide.ctaText && slide.ctaUrl && (
          <Link
            href={slide.ctaUrl}
            className="inline-block bg-gold text-bg px-8 py-3.5 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold-muted transition-colors w-fit"
          >
            {slide.ctaText}
          </Link>
        )}
      </div>

      {/* Navigation arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 text-cream/50 hover:text-cream transition-colors"
            aria-label="Anterior"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 text-cream/50 hover:text-cream transition-colors"
            aria-label="Siguiente"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === current ? "bg-gold w-6" : "bg-cream/30 hover:bg-cream/50"
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
