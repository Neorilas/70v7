"use client"

import { useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"

export default function RecuperarPage() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })

    setLoading(false)
    setSent(true)
  }

  if (sent) {
    return (
      <>
        <h1 className="font-cinzel text-2xl text-center text-cream mb-6">Revisa tu email</h1>
        <p className="text-center text-cream/70 font-crimson mb-8">
          Si existe una cuenta con <span className="text-gold">{email}</span>, recibirás un enlace
          para restablecer tu contraseña.
        </p>
        <Link href="/login">
          <Button variant="secondary" className="w-full">
            Volver a iniciar sesión
          </Button>
        </Link>
      </>
    )
  }

  return (
    <>
      <h1 className="font-cinzel text-2xl text-center text-cream mb-4">Recuperar contraseña</h1>
      <p className="text-center text-cream/60 font-crimson mb-8 text-sm">
        Introduce tu email y te enviaremos un enlace para restablecer tu contraseña.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
          required
          autoComplete="email"
        />

        <Button type="submit" loading={loading} className="w-full">
          Enviar enlace
        </Button>
      </form>

      <p className="mt-6 text-center text-sm font-crimson text-muted">
        <Link href="/login" className="text-gold hover:text-gold-muted transition-colors">
          Volver a iniciar sesión
        </Link>
      </p>
    </>
  )
}
