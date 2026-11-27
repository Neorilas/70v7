import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

vi.mock("next-auth/jwt", () => ({
  getToken: vi.fn(),
}))

import { getToken } from "next-auth/jwt"

function createMiddlewareRequest(path: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"))
}

describe("middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("permite acceso a /admin con rol admin", async () => {
    vi.mocked(getToken).mockResolvedValue({ role: "admin" } as never)

    const { middleware } = await import("@/middleware")
    const req = createMiddlewareRequest("/admin/products")
    const res = await middleware(req)

    expect(res.status).toBe(200)
  })

  it("redirige /admin sin sesión", async () => {
    vi.mocked(getToken).mockResolvedValue(null)

    const { middleware } = await import("@/middleware")
    const req = createMiddlewareRequest("/admin/products")
    const res = await middleware(req)

    expect(res.status).toBe(307)
    expect(res.headers.get("location")).toContain("/login")
  })

  it("redirige /admin con rol customer", async () => {
    vi.mocked(getToken).mockResolvedValue({ role: "customer" } as never)

    const { middleware } = await import("@/middleware")
    const req = createMiddlewareRequest("/admin/orders")
    const res = await middleware(req)

    expect(res.status).toBe(307)
    expect(res.headers.get("location")).toContain("/login")
  })

  it("permite /cuenta con sesión", async () => {
    vi.mocked(getToken).mockResolvedValue({ role: "customer" } as never)

    const { middleware } = await import("@/middleware")
    const req = createMiddlewareRequest("/cuenta/pedidos")
    const res = await middleware(req)

    expect(res.status).toBe(200)
  })

  it("redirige /cuenta sin sesión", async () => {
    vi.mocked(getToken).mockResolvedValue(null)

    const { middleware } = await import("@/middleware")
    const req = createMiddlewareRequest("/cuenta/perfil")
    const res = await middleware(req)

    expect(res.status).toBe(307)
    expect(res.headers.get("location")).toContain("/login")
  })

  it("exporta matcher correcto", async () => {
    const { config } = await import("@/middleware")
    expect(config.matcher).toContain("/admin/:path*")
    expect(config.matcher).toContain("/cuenta/:path*")
  })
})
