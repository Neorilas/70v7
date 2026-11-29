import { describe, it, expect } from "vitest"

function sanitizeCallbackUrl(raw: string | null): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/cuenta"
}

function getRedirectDestination(
  rawCallback: string | null,
  callbackUrl: string,
  role: string | undefined
): string {
  if (rawCallback) return callbackUrl
  return role === "admin" ? "/admin" : "/cuenta"
}

describe("Login — sanitizeCallbackUrl", () => {
  it("acepta rutas relativas válidas", () => {
    expect(sanitizeCallbackUrl("/cuenta")).toBe("/cuenta")
    expect(sanitizeCallbackUrl("/admin/pedidos/123")).toBe("/admin/pedidos/123")
  })

  it("rechaza URLs absolutas (open redirect)", () => {
    expect(sanitizeCallbackUrl("https://evil.com")).toBe("/cuenta")
    expect(sanitizeCallbackUrl("http://evil.com")).toBe("/cuenta")
  })

  it("rechaza protocol-relative URLs", () => {
    expect(sanitizeCallbackUrl("//evil.com")).toBe("/cuenta")
  })

  it("devuelve /cuenta cuando no hay callbackUrl", () => {
    expect(sanitizeCallbackUrl(null)).toBe("/cuenta")
    expect(sanitizeCallbackUrl("")).toBe("/cuenta")
  })
})

describe("Login — getRedirectDestination", () => {
  it("admin sin callbackUrl explícito va a /admin", () => {
    expect(getRedirectDestination(null, "/cuenta", "admin")).toBe("/admin")
  })

  it("admin con callbackUrl explícito respeta el callbackUrl", () => {
    expect(getRedirectDestination("/admin/pedidos/5", "/admin/pedidos/5", "admin")).toBe("/admin/pedidos/5")
  })

  it("customer sin callbackUrl va a /cuenta", () => {
    expect(getRedirectDestination(null, "/cuenta", "customer")).toBe("/cuenta")
  })

  it("customer con callbackUrl explícito respeta el callbackUrl", () => {
    expect(getRedirectDestination("/tienda", "/tienda", "customer")).toBe("/tienda")
  })

  it("rol undefined (sesión sin role) va a /cuenta", () => {
    expect(getRedirectDestination(null, "/cuenta", undefined)).toBe("/cuenta")
  })
})
