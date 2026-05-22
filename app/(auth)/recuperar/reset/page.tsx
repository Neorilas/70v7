"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted font-crimson">Cargando...</p>}>
      <ResetPasswordForm />
    </Suspense>
  )
}

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  if (!token) {
    return (
      <>
        <h1 className="font-cinzel text-2xl text-center text-cream mb-6">Enlace no válido</h1>
        <p className="text-center text-cream/60 font-crimson mb-8">
          Este enlace de restablecimiento no es válido o ha expirado.
        </p>
        <Link href="/recuperar">
          <Button variant="secondary" className="w-full">
            Solicitar nuevo enlace
          </Button>
        </Link>
      </>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden")
      return
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres")
      return
    }

    setLoading(true)

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || "Error al restablecer la contraseña")
      return
    }

    router.push("/login?reset=1")
  }

  return (
    <>
      <h1 className="font-cinzel text-2xl text-center text-cream mb-8">Nueva contraseña</h1>

      {error && (
        <div className="bg-crimson/10 border border-crimson/30 text-crimson px-4 py-3 mb-6 text-sm text-center font-crimson">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="password"
          label="Nueva contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 8 caracteres"
          required
          autoComplete="new-password"
        />
        <Input
          id="confirmPassword"
          label="Confirmar contraseña"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repite tu contraseña"
          required
          autoComplete="new-password"
        />

        <Button type="submit" loading={loading} className="w-full">
          Restablecer contraseña
        </Button>
      </form>
    </>
  )
}
