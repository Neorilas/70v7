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
    <section className="relative w-full h-[80vh] min-h-[500px] max-h-[800px] overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{ backgroundColor: slide.bgColor || "#F7F4EF" }}
      >
        {slide.imageUrl ? (
          <Image
            src={slide.imageUrl}
            alt={slide.title || ""}
            fill
            className="object-cover opacity-80"
            priority={current === 0}
            sizes="100vw"
          />
        ) : (
          <div className="absolute inset-0 hero-gradient" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/50 to-transparent" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-gold/5 rounded-full" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-gold/8 rounded-full" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex flex-col justify-center">
        <div className="max-w-2xl">
          {slide.title && (
            <h1 className="font-cinzel text-4xl md:text-6xl lg:text-7xl font-bold text-cream tracking-wider mb-4 animate-fade-in-up leading-[1.1]">
              {slide.title}
            </h1>
          )}
          {slide.subtitle && (
            <p className="text-lg md:text-xl text-cream/60 mb-8 max-w-xl leading-relaxed animate-fade-in-up-delay">
              {slide.subtitle}
            </p>
          )}
          {slide.ctaText && slide.ctaUrl ? (
            <Link
              href={slide.ctaUrl}
              className="animate-fade-in-up-delay-2 inline-block bg-gold text-white px-10 py-4 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-cream hover:text-white transition-all duration-300 w-fit"
            >
              {slide.ctaText}
            </Link>
          ) : (
            <Link
              href="/tienda"
              className="animate-fade-in-up-delay-2 inline-block border-2 border-gold text-gold px-10 py-4 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition-all duration-300 w-fit"
            >
              Explorar tienda
            </Link>
          )}
        </div>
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
