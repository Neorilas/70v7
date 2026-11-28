"use client"

import { useEffect } from "react"

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h1 className="font-cinzel text-4xl font-bold text-gold mb-4">Error</h1>
        <p className="text-lg text-cream/70 mb-8">
          Ha ocurrido un error inesperado. Inténtalo de nuevo.
        </p>
        <button
          onClick={reset}
          className="inline-block border-2 border-gold text-gold px-8 py-3 font-cinzel text-sm font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition-all duration-300"
        >
          Reintentar
        </button>
      </div>
    </div>
  )
}
