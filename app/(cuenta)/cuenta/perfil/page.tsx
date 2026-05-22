"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"

interface Address {
  id?: number
  label: string
  name: string
  addressLine1: string
  addressLine2: string | null
  city: string
  province: string | null
  postalCode: string
  country: string
  phone: string | null
  isDefault: boolean
}

interface Profile {
  id: number
  email: string
  name: string | null
  phone: string | null
  addresses: Address[]
}

export default function PerfilPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    const res = await fetch("/api/account/profile")
    if (res.ok) {
      const data = await res.json()
      setProfile(data)
      setName(data.name || "")
      setPhone(data.phone || "")
    }
    setLoading(false)
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    setSaving(true)

    const body: Record<string, unknown> = { name, phone: phone || null }

    if (newPassword) {
      if (newPassword !== confirmPassword) {
        setMessage({ type: "error", text: "Las contraseñas no coinciden" })
        setSaving(false)
        return
      }
      if (newPassword.length < 8) {
        setMessage({ type: "error", text: "La nueva contraseña debe tener al menos 8 caracteres" })
        setSaving(false)
        return
      }
      body.currentPassword = currentPassword
      body.newPassword = newPassword
    }

    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    const data = await res.json()
    setSaving(false)

    if (!res.ok) {
      setMessage({ type: "error", text: data.error || "Error al guardar" })
      return
    }

    setProfile(data)
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setMessage({ type: "success", text: "Perfil actualizado" })
  }

  if (loading) {
    return <div className="animate-pulse h-64 bg-surface rounded" />
  }

  if (!profile) {
    return <p className="text-crimson font-crimson">Error al cargar el perfil</p>
  }

  return (
    <>
      <h1 className="font-cinzel text-2xl text-cream mb-8">Mi perfil</h1>

      {message && (
        <div
          className={`px-4 py-3 mb-6 text-sm text-center font-crimson border ${
            message.type === "success"
              ? "bg-green-900/20 border-green-800/30 text-green-400"
              : "bg-crimson/10 border-crimson/30 text-crimson"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-8">
        <div className="bg-surface border border-border p-6">
          <h2 className="font-cinzel text-sm tracking-wider text-gold mb-5">Datos personales</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              id="email"
              label="Email"
              value={profile.email}
              disabled
              className="opacity-60"
            />
            <Input
              id="name"
              label="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id="phone"
              label="Teléfono"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Opcional"
            />
          </div>
        </div>

        <div className="bg-surface border border-border p-6">
          <h2 className="font-cinzel text-sm tracking-wider text-gold mb-5">Cambiar contraseña</h2>
          <p className="text-xs text-muted font-crimson mb-4">Deja en blanco si no quieres cambiarla.</p>
          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              id="currentPassword"
              label="Contraseña actual"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />
            <div />
            <Input
              id="newPassword"
              label="Nueva contraseña"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
            />
            <Input
              id="confirmPassword"
              label="Confirmar nueva contraseña"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
        </div>

        <Button type="submit" loading={saving}>
          Guardar cambios
        </Button>
      </form>

      {profile.addresses.length > 0 && (
        <div className="mt-10">
          <h2 className="font-cinzel text-sm tracking-wider text-gold mb-5">Direcciones guardadas</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {profile.addresses.map((addr) => (
              <div key={addr.id} className="bg-surface border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-cinzel text-cream">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="text-[10px] bg-gold/10 text-gold px-2 py-0.5 font-cinzel tracking-wider">
                      PRINCIPAL
                    </span>
                  )}
                </div>
                <div className="text-sm text-cream/70 font-crimson space-y-0.5">
                  <p>{addr.name}</p>
                  <p>{addr.addressLine1}</p>
                  {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                  <p>
                    {addr.postalCode} {addr.city}
                    {addr.province && `, ${addr.province}`}
                  </p>
                  {addr.phone && <p>{addr.phone}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
