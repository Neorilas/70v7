"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { getTagColor } from "@/components/admin/TagSelector"

interface BlogPost {
  id: number
  title: string
  slug: string
  published: boolean
  publishedAt: string | null
  scheduledAt: string | null
  createdAt: string
  tags: string | null
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

type PostStatus = "published" | "scheduled" | "draft"

function getPostStatus(post: BlogPost): PostStatus {
  if (post.published) return "published"
  if (post.scheduledAt) return "scheduled"
  return "draft"
}

const STATUS_STYLES: Record<PostStatus, { bg: string; label: string }> = {
  published: { bg: "bg-green-500/10 text-green-400", label: "Publicado" },
  scheduled: { bg: "bg-amber-500/10 text-amber-400", label: "Programado" },
  draft: { bg: "bg-cream/5 text-muted", label: "Borrador" },
}

function CalendarView({ posts }: { posts: BlogPost[] }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7

  const postsByDay = useMemo(() => {
    const map: Record<string, BlogPost[]> = {}
    for (const post of posts) {
      const dateStr = post.publishedAt || post.scheduledAt || post.createdAt
      if (!dateStr) continue
      const d = new Date(dateStr)
      if (d.getFullYear() === year && d.getMonth() === month) {
        const key = d.getDate().toString()
        if (!map[key]) map[key] = []
        map[key].push(post)
      }
    }
    return map
  }, [posts, year, month])

  function prevMonth() {
    setCurrentMonth(new Date(year, month - 1, 1))
  }
  function nextMonth() {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

  return (
    <div className="bg-surface border border-border p-4">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="text-muted hover:text-gold text-xs transition-colors"
        >
          ← Anterior
        </button>
        <h3 className="font-cinzel text-xs font-bold text-cream uppercase tracking-wider">
          {currentMonth.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
        </h3>
        <button
          onClick={nextMonth}
          className="text-muted hover:text-gold text-xs transition-colors"
        >
          Siguiente →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px">
        {days.map((d) => (
          <div key={d} className="text-center text-[10px] font-cinzel text-muted uppercase tracking-wider py-1">
            {d}
          </div>
        ))}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="p-1 min-h-[60px]" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const dayPosts = postsByDay[day.toString()] || []
          const isToday =
            new Date().getDate() === day &&
            new Date().getMonth() === month &&
            new Date().getFullYear() === year

          return (
            <div
              key={day}
              className={`p-1 min-h-[60px] border border-border/50 ${
                isToday ? "bg-gold/5" : ""
              }`}
            >
              <span
                className={`text-[10px] font-mono ${
                  isToday ? "text-gold font-bold" : "text-muted"
                }`}
              >
                {day}
              </span>
              {dayPosts.map((post) => {
                const status = getPostStatus(post)
                return (
                  <Link
                    key={post.id}
                    href={`/admin/blog/${post.id}`}
                    className={`block mt-0.5 px-1 py-0.5 text-[9px] font-crimson truncate rounded-sm ${STATUS_STYLES[status].bg} hover:opacity-80 transition-opacity`}
                    title={post.title}
                  >
                    {post.title}
                  </Link>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [allPosts, setAllPosts] = useState<BlogPost[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<"list" | "calendar">("list")

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: "200" })

    fetch(`/api/admin/blog?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setAllPosts(data.posts)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (search) params.set("search", search)

    fetch(`/api/admin/blog?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setPosts(data.posts)
        setPagination(data.pagination)
        setLoading(false)
      })
  }, [page, search])

  const stats = useMemo(() => {
    const total = allPosts.length
    const published = allPosts.filter((p) => p.published).length
    const scheduled = allPosts.filter((p) => !p.published && p.scheduledAt).length
    const drafts = total - published - scheduled
    return { total, published, scheduled, drafts }
  }, [allPosts])

  const upcoming = useMemo(() => {
    const now = new Date()
    return allPosts
      .filter((p) => p.scheduledAt && new Date(p.scheduledAt) > now)
      .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
      .slice(0, 5)
  }, [allPosts])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar este post?")) return

    const res = await fetch(`/api/admin/blog/${id}`, { method: "DELETE" })
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id))
      setAllPosts((prev) => prev.filter((p) => p.id !== id))
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-cinzel text-xl font-bold text-cream uppercase tracking-wider">
          Blog
        </h1>
        <Link
          href="/admin/blog/nuevo"
          className="bg-gold text-bg px-4 py-2 text-xs font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors"
        >
          Nuevo post
        </Link>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total posts", value: stats.total, color: "text-cream" },
          { label: "Publicados", value: stats.published, color: "text-green-400" },
          { label: "Programados", value: stats.scheduled, color: "text-amber-400" },
          { label: "Borradores", value: stats.drafts, color: "text-muted" },
        ].map((stat) => (
          <div key={stat.label} className="bg-surface border border-border p-4 text-center">
            <p className={`text-2xl font-cinzel font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-muted font-crimson mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Próximos programados */}
      {upcoming.length > 0 && (
        <div className="bg-surface border border-border p-4 mb-6">
          <h2 className="font-cinzel text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
            Próximas publicaciones programadas
          </h2>
          <div className="space-y-2">
            {upcoming.map((post) => (
              <Link
                key={post.id}
                href={`/admin/blog/${post.id}`}
                className="flex items-center justify-between py-1.5 hover:bg-white/5 px-2 transition-colors"
              >
                <span className="text-sm font-crimson text-cream truncate">{post.title}</span>
                <span className="text-xs font-mono text-amber-400 ml-4 shrink-0">
                  {new Date(post.scheduledAt!).toLocaleDateString("es-ES", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Vista toggle + búsqueda */}
      <div className="flex items-center gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar posts..."
            className="w-full max-w-sm bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
          />
        </form>
        <div className="flex items-center gap-1">
          {(["list", "calendar"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 text-[10px] font-cinzel uppercase tracking-wider transition-colors ${
                view === v ? "bg-gold text-bg" : "text-muted hover:text-cream border border-border"
              }`}
            >
              {v === "list" ? "Lista" : "Calendario"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-muted font-crimson">Cargando...</p>
      ) : view === "calendar" ? (
        <CalendarView posts={allPosts} />
      ) : posts.length === 0 ? (
        <p className="text-muted font-crimson">No hay posts</p>
      ) : (
        <div className="bg-surface border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted font-cinzel uppercase tracking-wider">
                <th className="text-left px-4 py-3">Título</th>
                <th className="text-left px-4 py-3">Estado</th>
                <th className="text-left px-4 py-3">Tags</th>
                <th className="text-left px-4 py-3">Fecha</th>
                <th className="text-right px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const status = getPostStatus(post)
                const statusInfo = STATUS_STYLES[status]
                return (
                  <tr key={post.id} className="border-b border-border last:border-b-0 hover:bg-white/5">
                    <td className="px-4 py-3 font-crimson text-cream">{post.title}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-cinzel uppercase tracking-wider ${statusInfo.bg}`}
                      >
                        {statusInfo.label}
                      </span>
                      {status === "scheduled" && post.scheduledAt && (
                        <span className="block text-[9px] text-amber-400/70 font-mono mt-0.5">
                          {new Date(post.scheduledAt).toLocaleDateString("es-ES", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {post.tags
                          ? post.tags.split(",").map((tag) => {
                              const trimmed = tag.trim()
                              return (
                                <span
                                  key={trimmed}
                                  className={`inline-block px-1.5 py-0.5 text-[9px] font-cinzel uppercase tracking-wider border ${getTagColor(trimmed)}`}
                                >
                                  {trimmed}
                                </span>
                              )
                            })
                          : <span className="text-muted text-xs">—</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted font-mono text-xs">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("es-ES")
                        : new Date(post.createdAt).toLocaleDateString("es-ES")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/blog/${post.id}`}
                        className="text-gold hover:text-gold-muted text-xs font-crimson mr-3"
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="text-crimson hover:text-red-400 text-xs font-crimson"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {view === "list" && pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {page > 1 && (
            <button
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 border border-border text-xs text-muted hover:border-gold hover:text-gold transition-colors"
            >
              Anterior
            </button>
          )}
          <span className="px-3 py-1 text-xs text-muted font-mono">
            {page} / {pagination.totalPages}
          </span>
          {page < pagination.totalPages && (
            <button
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 border border-border text-xs text-muted hover:border-gold hover:text-gold transition-colors"
            >
              Siguiente
            </button>
          )}
        </div>
      )}
    </div>
  )
}
