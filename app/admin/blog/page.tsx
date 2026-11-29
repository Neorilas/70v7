"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

interface BlogPost {
  id: number
  title: string
  slug: string
  published: boolean
  publishedAt: string | null
  createdAt: string
  tags: string | null
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
  }

  async function handleDelete(id: number) {
    if (!confirm("¿Eliminar este post?")) return

    const res = await fetch(`/api/admin/blog/${id}`, { method: "DELETE" })
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id))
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

      <form onSubmit={handleSearch} className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar posts..."
          className="w-full max-w-sm bg-bg border border-border px-3 py-2 text-sm text-cream font-crimson focus:border-gold focus:outline-none"
        />
      </form>

      {loading ? (
        <p className="text-muted font-crimson">Cargando...</p>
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
              {posts.map((post) => (
                <tr key={post.id} className="border-b border-border last:border-b-0 hover:bg-white/5">
                  <td className="px-4 py-3 font-crimson text-cream">{post.title}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-cinzel uppercase tracking-wider ${
                        post.published
                          ? "bg-green-500/10 text-green-400"
                          : "bg-cream/5 text-muted"
                      }`}
                    >
                      {post.published ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted font-crimson text-xs">{post.tags || "—"}</td>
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
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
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
