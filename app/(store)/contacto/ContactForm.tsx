"use client"

import { useState } from "react"

export function ContactForm({ email = "70v7mt1822@gmail.com" }: { email?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus("sending")
    const form = e.currentTarget
    const data = new FormData(form)

    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(
      data.get("subject") as string
    )}&body=${encodeURIComponent(
      `Nombre: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`
    )}`

    window.location.href = mailtoLink
    setStatus("sent")
    form.reset()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-xs font-cinzel tracking-widest uppercase text-cream/70 mb-1">
          Nombre
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          className="w-full px-3 py-2 bg-surface border border-border text-sm text-cream focus:border-gold focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-xs font-cinzel tracking-widest uppercase text-cream/70 mb-1">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="w-full px-3 py-2 bg-surface border border-border text-sm text-cream focus:border-gold focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label htmlFor="subject" className="block text-xs font-cinzel tracking-widest uppercase text-cream/70 mb-1">
          Asunto
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          required
          className="w-full px-3 py-2 bg-surface border border-border text-sm text-cream focus:border-gold focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-cinzel tracking-widest uppercase text-cream/70 mb-1">
          Mensaje
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          className="w-full px-3 py-2 bg-surface border border-border text-sm text-cream focus:border-gold focus:outline-none transition-colors resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full py-2.5 bg-gold text-surface font-cinzel text-sm tracking-widest uppercase hover:bg-gold/90 transition-colors disabled:opacity-50"
      >
        {status === "sending" ? "Enviando..." : "Enviar mensaje"}
      </button>

      {status === "sent" && (
        <p className="text-sm text-gold">
          Se ha abierto tu cliente de correo. Si no se abrió, escríbenos directamente a {email}.
        </p>
      )}
    </form>
  )
}
