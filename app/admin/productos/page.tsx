"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"

interface Product {
  id: number
  slug: string
  name: string
  price: number
  active: boolean
  isFeatured: boolean
  collection: string | null
  mainImage: string | null
  totalStock: number
}

interface Pagination {
  page: number
  totalPages: number
  total: number
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, totalPages: 1, total: 0 })
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchProducts = useCallback(async (page = 1) => {
    setLoading(true)
    const params = new URLSearchParams({ page: page.toString(), limit: "20" })
    if (search) params.set("search", search)

    const res = await fetch(`/api/admin/products?${params}`)
    const data = await res.json()
    setProducts(data.products)
    setPagination(data.pagination)
    setLoading(false)
  }, [search])

  useEffect(() => {
    fetchProducts(1)
  }, [fetchProducts])

  async function handleDelete(product: Product) {
    if (!confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" })
    if (res.ok) fetchProducts(pagination.page)
  }

  async function toggleActive(product: Product) {
    await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !product.active }),
    })
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, active: !p.active } : p))
    )
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-cinzel text-2xl font-bold text-cream">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="bg-gold text-bg px-4 py-2.5 text-sm font-cinzel font-semibold uppercase tracking-wider hover:bg-gold-muted transition-colors"
        >
          + Nuevo producto
        </Link>
      </div>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchProducts(1)}
          className="bg-surface border border-border px-3 py-2 text-sm text-cream placeholder:text-muted font-crimson focus:border-gold focus:outline-none flex-1"
        />
        <button
          onClick={() => fetchProducts(1)}
          className="bg-gold/10 text-gold px-4 py-2 text-sm font-crimson hover:bg-gold/20 transition-colors"
        >
          Buscar
        </button>
      </div>

      <div className="bg-surface border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted font-crimson">
              <th className="px-4 py-3 font-normal">Imagen</th>
              <th className="px-4 py-3 font-normal">Producto</th>
              <th className="px-4 py-3 font-normal">Colección</th>
              <th className="px-4 py-3 font-normal text-right">Precio</th>
              <th className="px-4 py-3 font-normal text-right">Stock</th>
              <th className="px-4 py-3 font-normal text-center">Activo</th>
              <th className="px-4 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted font-crimson">
                  Cargando...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted font-crimson">
                  No se encontraron productos
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3">
                    {product.mainImage ? (
                      <img
                        src={product.mainImage}
                        alt={product.name}
                        className="w-10 h-10 object-cover bg-bg"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-bg border border-border flex items-center justify-center text-muted text-xs">
                        —
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/productos/${product.id}`}
                      className="font-crimson text-cream hover:text-gold transition-colors"
                    >
                      {product.name}
                    </Link>
                    {product.isFeatured && (
                      <span className="ml-2 text-[10px] font-mono text-gold uppercase">★</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted font-crimson">{product.collection || "—"}</td>
                  <td className="px-4 py-3 text-right font-mono text-cream">
                    {formatPrice(product.price)}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono ${product.totalStock < 5 ? "text-crimson" : "text-cream/60"}`}>
                    {product.totalStock}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => toggleActive(product)}
                      className={`w-8 h-5 rounded-full relative transition-colors ${
                        product.active ? "bg-gold" : "bg-border"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                          product.active ? "left-3.5" : "left-0.5"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <Link
                      href={`/admin/productos/${product.id}`}
                      className="text-xs text-gold hover:underline font-crimson"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => handleDelete(product)}
                      className="text-xs text-muted hover:text-crimson font-crimson transition-colors"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm font-crimson">
          <span className="text-muted">
            {pagination.total} productos — Página {pagination.page} de {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => fetchProducts(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-1 border border-border text-cream disabled:opacity-30 hover:border-gold transition-colors"
            >
              Anterior
            </button>
            <button
              onClick={() => fetchProducts(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-1 border border-border text-cream disabled:opacity-30 hover:border-gold transition-colors"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </>
  )
}
