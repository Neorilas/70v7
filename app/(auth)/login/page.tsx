"use client"

import { useState, Suspense } from "react"
import { signIn, getSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted font-crimson">Cargando...</p>}>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawCallback = searchParams.get("callbackUrl")
  const callbackUrl = rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//") ? rawCallback : "/cuenta"
  const registered = searchParams.get("registered")
  const reset = searchParams.get("reset")

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)

  function validate(): boolean {
    const errors: { email?: string; password?: string } = {}

    if (!email.trim()) {
      errors.email = "El email es obligatorio"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Formato de email no válido"
    }

    if (!password) {
      errors.password = "La contraseña es obligatoria"
    } else if (password.length < 6) {
      errors.password = "La contraseña debe tener al menos 6 caracteres"
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setFieldErrors({})

    if (!validate()) return

    setLoading(true)

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Email o contraseña incorrectos")
        return
      }

      const session = await getSession()
      if (!session) {
        setError("No se pudo iniciar sesión, inténtalo de nuevo")
        return
      }

      const destination = rawCallback
        ? callbackUrl
        : session.user?.role === "admin" ? "/admin" : "/cuenta"
      router.push(destination)
      router.refresh()
    } catch {
      setError("Error de conexión, inténtalo de nuevo")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="font-cinzel text-2xl text-center text-cream mb-8">Iniciar sesión</h1>

      {registered && (
        <div className="bg-gold/10 border border-gold/30 text-gold px-4 py-3 mb-6 text-sm text-center font-crimson">
          Cuenta creada. Ya puedes iniciar sesión.
        </div>
      )}

      {reset && (
        <div className="bg-gold/10 border border-gold/30 text-gold px-4 py-3 mb-6 text-sm text-center font-crimson">
          Contraseña restablecida. Ya puedes iniciar sesión.
        </div>
      )}

      {error && (
        <div className="bg-crimson/10 border border-crimson/30 text-crimson px-4 py-3 mb-6 text-sm text-center font-crimson">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setFieldErrors((prev) => ({ ...prev, email: undefined })) }}
          placeholder="tu@email.com"
          error={fieldErrors.email}
          autoComplete="email"
        />
        <Input
          id="password"
          label="Contraseña"
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setFieldErrors((prev) => ({ ...prev, password: undefined })) }}
          placeholder="********"
          error={fieldErrors.password}
          autoComplete="current-password"
        />

        <Button type="submit" loading={loading} className="w-full">
          Entrar
        </Button>
      </form>

      <div className="mt-6 text-center space-y-3 text-sm font-crimson">
        <Link href="/recuperar" className="block text-muted hover:text-gold transition-colors">
          ¿Olvidaste tu contraseña?
        </Link>
        <p className="text-muted">
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="text-gold hover:text-gold-muted transition-colors">
            Crear cuenta
          </Link>
        </p>
      </div>
    </>
  )
}
