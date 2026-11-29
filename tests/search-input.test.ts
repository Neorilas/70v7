import { describe, it, expect } from "vitest"

describe("SearchInput", () => {
  it("exporta el componente SearchInput como función", async () => {
    const mod = await import("@/components/store/SearchInput")
    expect(mod.SearchInput).toBeDefined()
    expect(typeof mod.SearchInput).toBe("function")
  })
})

describe("TiendaSearch", () => {
  it("exporta el componente TiendaSearch como función", async () => {
    const mod = await import("@/app/(store)/tienda/TiendaSearch")
    expect(mod.TiendaSearch).toBeDefined()
    expect(typeof mod.TiendaSearch).toBe("function")
  })
})
