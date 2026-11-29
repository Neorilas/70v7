"use client"

import { Suspense } from "react"
import { SearchInput } from "@/components/store/SearchInput"

function TiendaSearchInner() {
  return (
    <SearchInput
      className="max-w-lg"
      placeholder="Buscar por nombre de producto…"
    />
  )
}

export function TiendaSearch() {
  return (
    <Suspense fallback={<div className="h-11 max-w-lg bg-surface border border-border animate-pulse" />}>
      <TiendaSearchInner />
    </Suspense>
  )
}
