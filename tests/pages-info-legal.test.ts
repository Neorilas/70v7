import { describe, it, expect } from "vitest"

describe("Páginas informativas — exportación", () => {
  it("sobre-nosotros exporta default y metadata", async () => {
    const mod = await import("@/app/(store)/sobre-nosotros/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Sobre nosotros")
  })

  it("envios exporta default y metadata", async () => {
    const mod = await import("@/app/(store)/envios/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Envíos")
  })

  it("devoluciones exporta default y metadata", async () => {
    const mod = await import("@/app/(store)/devoluciones/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Devoluciones")
  })

  it("contacto exporta default y metadata", async () => {
    const mod = await import("@/app/(store)/contacto/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Contacto")
  })

  it("preguntas-frecuentes exporta default y metadata", async () => {
    const mod = await import("@/app/(store)/preguntas-frecuentes/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Preguntas frecuentes")
  })
})

describe("Páginas legales — exportación", () => {
  it("aviso-legal exporta default y metadata con noindex", async () => {
    const mod = await import("@/app/(store)/aviso-legal/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Aviso legal")
    expect(mod.metadata.robots).toEqual({ index: false, follow: true })
  })

  it("privacidad exporta default y metadata con noindex", async () => {
    const mod = await import("@/app/(store)/privacidad/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Política de privacidad")
    expect(mod.metadata.robots).toEqual({ index: false, follow: true })
  })

  it("cookies exporta default y metadata con noindex", async () => {
    const mod = await import("@/app/(store)/cookies/page")
    expect(mod.default).toBeDefined()
    expect(typeof mod.default).toBe("function")
    expect(mod.metadata).toBeDefined()
    expect(mod.metadata.title).toBe("Política de cookies")
    expect(mod.metadata.robots).toEqual({ index: false, follow: true })
  })
})

describe("CookieBanner — exportación", () => {
  it("exporta CookieBanner como función", async () => {
    const mod = await import("@/components/store/CookieBanner")
    expect(mod.CookieBanner).toBeDefined()
    expect(typeof mod.CookieBanner).toBe("function")
  })
})

describe("ContactForm — exportación", () => {
  it("exporta ContactForm como función", async () => {
    const mod = await import("@/app/(store)/contacto/ContactForm")
    expect(mod.ContactForm).toBeDefined()
    expect(typeof mod.ContactForm).toBe("function")
  })
})
