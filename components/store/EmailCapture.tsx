"use client"

import { useState, useEffect, useCallback, type FormEvent } from "react"

const DISMISSED_KEY = "70v7-email-popup-dismissed"
const EMAILS_KEY = "70v7-captured-emails"
const DELAY_MS = 5000

export function EmailCapture() {
  const [visible, setVisible] = useState(false)
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISSED_KEY)) return
    } catch {
      return
    }
    const timer = setTimeout(() => setVisible(true), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  const dismiss = useCallback(() => {
    setVisible(false)
    try {
      localStorage.setItem(DISMISSED_KEY, "1")
    } catch {}
  }, [])

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault()
      if (!email.trim()) return

      try {
        const stored = localStorage.getItem(EMAILS_KEY)
        const emails: string[] = stored ? JSON.parse(stored) : []
        emails.push(email.trim())
        localStorage.setItem(EMAILS_KEY, JSON.stringify(emails))
      } catch {}

      setSubmitted(true)
      try {
        localStorage.setItem(DISMISSED_KEY, "1")
      } catch {}
      setTimeout(() => setVisible(false), 2000)
    },
    [email],
  )

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={dismiss}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative w-full sm:max-w-md bg-[#F7F4EF] sm:rounded-2xl rounded-t-2xl p-8 shadow-xl animate-[slideUp_0.3s_ease-out]">
        {/* Cerrar */}
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 text-[#2A2A28]/60 hover:text-[#2A2A28] transition-colors text-xl leading-none"
          aria-label="Cerrar"
          type="button"
        >
          &times;
        </button>

        {submitted ? (
          <div className="text-center py-4">
            <p className="font-[family-name:var(--font-cinzel)] text-xl text-[#5C6B4F] font-bold">
              Gracias
            </p>
            <p className="font-[family-name:var(--font-crimson)] text-[#2A2A28] mt-2">
              Revisa tu email para recibir tu descuento.
            </p>
          </div>
        ) : (
          <>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl text-[#2A2A28] text-center font-bold">
              10% de descuento
            </h2>
            <p className="font-[family-name:var(--font-crimson)] text-[#2A2A28]/80 text-center mt-2 text-lg">
              en tu primer pedido
            </p>
            <p className="font-[family-name:var(--font-crimson)] text-[#2A2A28]/60 text-center mt-1">
              Suscr&iacute;bete y recibe tu c&oacute;digo de descuento.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full px-4 py-3 rounded-lg border border-[#5C6B4F]/30 bg-white font-[family-name:var(--font-crimson)] text-[#2A2A28] placeholder:text-[#2A2A28]/40 focus:outline-none focus:ring-2 focus:ring-[#5C6B4F]/50"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#5C6B4F] text-white font-[family-name:var(--font-cinzel)] font-bold tracking-wide hover:bg-[#4a5940] transition-colors"
              >
                Conseguir mi descuento
              </button>
            </form>
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(1rem);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
