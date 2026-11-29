"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

const COOKIE_KEY = "70v7-cookie-consent"

export function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        setVisible(true)
      }
    } catch {
      // localStorage no disponible
    }
  }, [])

  function accept() {
    try {
      localStorage.setItem(COOKIE_KEY, "accepted")
    } catch {
      // ignorar
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border p-4 shadow-lg">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
        <p className="text-sm text-cream/80 flex-1 text-center sm:text-left">
          Usamos cookies técnicas para que la tienda funcione correctamente.{" "}
          <Link href="/cookies" className="text-gold hover:underline">
            Más información
          </Link>
        </p>
        <button
          onClick={accept}
          className="shrink-0 px-6 py-2 bg-gold text-surface font-cinzel text-xs tracking-widest uppercase hover:bg-gold/90 transition-colors"
        >
          Aceptar
        </button>
      </div>
    </div>
  )
}
