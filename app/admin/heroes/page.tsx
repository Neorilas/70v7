"use client"

import { useState, useEffect } from "react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

interface Hero {
  id: number
  title: string | null
  subtitle: string | null
  ctaText: string | null
  ctaUrl: string | null
  imageUrl: string | null
  bgColor: string | null
  active: boolean
  sortOrder: number
}

export default function HeroesPage() {
  const [heroes, setHeroes] = useState<Hero[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingHero, setEditingHero] = useState<Hero | null>(null)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [ctaText, setCtaText] = useState("")
  const [ctaUrl, setCtaUrl] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [bgColor, setBgColor] = useState("")
  const [active, setActive] = useState(true)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  async function fetchHeroes() {
    const res = await fetch("/api/admin/heroes")
    setHeroes(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    fetchHeroes()
  }, [])

  function resetForm() {
    setTitle("")
    setSubtitle("")
    setCtaText("")
    setCtaUrl("")
    setImageUrl("")
    setBgColor("")
    setActive(true)
    setEditingHero(null)
    setShowForm(false)
  }

  function startEdit(hero: Hero) {
    setTitle(hero.title || "")
    setSubtitle(hero.subtitle || "")
    setCtaText(hero.ctaText || "")
    setCtaUrl(hero.ctaUrl || "")
    setImageUrl(hero.imageUrl || "")
    setBgColor(hero.bgColor || "")
    setActive(hero.active)
    setEditingHero(hero)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const body = {
      title: title || null,
      subtitle: subtitle || null,
      ctaText: ctaText || null,
      ctaUrl: ctaUrl || null,
      imageUrl: imageUrl || null,
      bgColor: bgColor || null,
      active,
    }

    if (editingHero) {
      await fetch(`/api/admin/heroes/${editingHero.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    } else {
      await fetch("/api/admin/heroes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, sortOrder: heroes.length }),
      })
    }

    resetForm()
    fetchHeroes()
    setSaving(false)
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar este hero?")) return
    await fetch(`/api/admin/heroes/${id}`, { method: "DELETE" })
    fetchHeroes()
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active: dragActive, over } = event
    if (!over || dragActive.id === over.id) return

    const oldIndex = heroes.findIndex((h) => h.id === dragActive.id)
    const newIndex = heroes.findIndex((h) => h.id === over.id)
    const reordered = arrayMove(heroes, oldIndex, newIndex)
    setHeroes(reordered)

    await fetch("/api/admin/heroes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((h) => h.id) }),
    })
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-cinzel text-2xl font-bold text-cream">Heroes</h1>
        <button
          onClick={() => {
            if (showForm) resetForm()
            else setShowForm(true)
          }}
          className="bg-gold text-bg px-4 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors"
        >
          {showForm ? "Cancelar" : "+ Nuevo hero"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-surface border border-border p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Título</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Subtítulo</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Texto CTA</label>
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                placeholder="Ver colección"
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson placeholder:text-muted focus:border-gold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">URL CTA</label>
              <input
                type="text"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="/colecciones/nueva"
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson placeholder:text-muted focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">URL imagen</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/heroes/..."
                className="w-full bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson placeholder:text-muted focus:border-gold focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted font-crimson">Color de fondo</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={bgColor || "#0A0A0A"}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-10 h-9 border border-border cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  placeholder="#0A0A0A"
                  className="flex-1 bg-bg border border-border px-3 py-2 text-sm text-cream font-mono focus:border-gold focus:outline-none"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-gold"
            />
            <span className="text-sm text-cream font-crimson">Activo</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="bg-gold text-bg px-6 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors disabled:opacity-50"
          >
            {saving ? "Guardando..." : editingHero ? "Guardar cambios" : "Crear hero"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-muted font-crimson">Cargando heroes...</p>
      ) : heroes.length === 0 ? (
        <p className="text-muted font-crimson bg-surface border border-border p-8 text-center">
          No hay heroes todavía
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={heroes.map((h) => h.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {heroes.map((hero) => (
                <SortableHeroItem
                  key={hero.id}
                  hero={hero}
                  onEdit={() => startEdit(hero)}
                  onDelete={() => handleDelete(hero.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <p className="text-xs text-muted font-crimson mt-4">
        Arrastra los heroes para reordenarlos. El orden se guarda automáticamente.
      </p>
    </>
  )
}

function SortableHeroItem({
  hero,
  onEdit,
  onDelete,
}: {
  hero: Hero
  onEdit: () => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: hero.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-surface border border-border flex items-center gap-4 p-4"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted hover:text-cream shrink-0"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
        </svg>
      </button>

      {hero.imageUrl ? (
        <img src={hero.imageUrl} alt="" className="w-16 h-10 object-cover bg-bg shrink-0" />
      ) : (
        <div
          className="w-16 h-10 shrink-0 border border-border"
          style={{ backgroundColor: hero.bgColor || "#0A0A0A" }}
        />
      )}

      <div className="flex-1 min-w-0">
        <p className="font-crimson text-cream truncate">
          {hero.title || <span className="text-muted italic">Sin título</span>}
        </p>
        {hero.subtitle && (
          <p className="text-xs text-muted font-crimson truncate">{hero.subtitle}</p>
        )}
      </div>

      <span
        className={`text-[10px] font-mono uppercase shrink-0 ${
          hero.active ? "text-green-400" : "text-muted"
        }`}
      >
        {hero.active ? "Activo" : "Inactivo"}
      </span>

      <div className="flex gap-2 shrink-0">
        <button
          onClick={onEdit}
          className="text-xs text-gold hover:text-gold-muted font-crimson transition-colors"
        >
          Editar
        </button>
        <button
          onClick={onDelete}
          className="text-xs text-muted hover:text-crimson font-crimson transition-colors"
        >
          Eliminar
        </button>
      </div>
    </div>
  )
}
