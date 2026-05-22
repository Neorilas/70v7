"use client"

import { useState, useEffect } from "react"

const SETTING_FIELDS = [
  { key: "shipping_price", label: "Precio de envío (€)", type: "number", placeholder: "4.99" },
  { key: "free_shipping_threshold", label: "Envío gratis a partir de (€)", type: "number", placeholder: "60.00" },
  { key: "whatsapp_number", label: "Número WhatsApp", type: "text", placeholder: "+34612345678" },
  { key: "contact_email", label: "Email de contacto", type: "email", placeholder: "info@70v7.es" },
]

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings(data)
        setLoading(false)
      })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)

    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    })

    if (res.ok) {
      const data = await res.json()
      setSettings(data)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }

    setSaving(false)
  }

  if (loading) {
    return <p className="text-muted font-crimson">Cargando ajustes...</p>
  }

  return (
    <>
      <h1 className="font-cinzel text-2xl font-bold text-cream mb-6">Ajustes</h1>

      <form onSubmit={handleSubmit} className="bg-surface border border-border p-6 space-y-5 max-w-xl">
        {SETTING_FIELDS.map((field) => (
          <div key={field.key} className="space-y-1">
            <label className="text-xs text-muted font-crimson">{field.label}</label>
            <input
              type={field.type}
              step={field.type === "number" ? "0.01" : undefined}
              value={settings[field.key] || ""}
              onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })}
              placeholder={field.placeholder}
              className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>
        ))}

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-gold text-bg px-6 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar ajustes"}
          </button>
          {saved && (
            <span className="text-sm text-green-400 font-crimson">Guardado correctamente</span>
          )}
        </div>
      </form>
    </>
  )
}
