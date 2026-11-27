import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { resend } from "@/lib/resend"
import bcrypt from "bcryptjs"
import { createRequest } from "./helpers/request"

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("registra cliente nuevo", async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(null)
    vi.mocked(prisma.customer.create).mockResolvedValue({
      id: 1, email: "nuevo@test.com", name: "Nuevo",
    } as never)

    const { POST } = await import("@/app/api/auth/register/route")
    const req = createRequest("/api/auth/register", {
      method: "POST",
      body: { email: "nuevo@test.com", password: "12345678", name: "Nuevo" },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.email).toBe("nuevo@test.com")
    expect(bcrypt.hash).toHaveBeenCalledWith("12345678", 12)
  })

  it("rechaza email duplicado", async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue({ id: 1 } as never)

    const { POST } = await import("@/app/api/auth/register/route")
    const req = createRequest("/api/auth/register", {
      method: "POST",
      body: { email: "existe@test.com", password: "12345678", name: "Ya existe" },
    })
    const res = await POST(req)

    expect(res.status).toBe(409)
  })

  it("rechaza contraseña corta", async () => {
    const { POST } = await import("@/app/api/auth/register/route")
    const req = createRequest("/api/auth/register", {
      method: "POST",
      body: { email: "test@test.com", password: "1234", name: "Test" },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it("rechaza sin nombre", async () => {
    const { POST } = await import("@/app/api/auth/register/route")
    const req = createRequest("/api/auth/register", {
      method: "POST",
      body: { email: "test@test.com", password: "12345678" },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})

describe("POST /api/auth/forgot-password", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("envía email si cliente existe", async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue({ id: 1, email: "test@test.com" } as never)
    vi.mocked(prisma.passwordResetToken.deleteMany).mockResolvedValue({} as never)
    vi.mocked(prisma.passwordResetToken.create).mockResolvedValue({} as never)
    vi.mocked(resend.emails.send).mockResolvedValue({ id: "email_1" } as never)

    const { POST } = await import("@/app/api/auth/forgot-password/route")
    const req = createRequest("/api/auth/forgot-password", {
      method: "POST",
      body: { email: "test@test.com" },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.ok).toBe(true)
    expect(prisma.passwordResetToken.create).toHaveBeenCalled()
    expect(resend.emails.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "test@test.com",
        subject: expect.stringContaining("contraseña"),
      })
    )
  })

  it("devuelve ok aunque email no exista (seguridad)", async () => {
    vi.mocked(prisma.customer.findUnique).mockResolvedValue(null)

    const { POST } = await import("@/app/api/auth/forgot-password/route")
    const req = createRequest("/api/auth/forgot-password", {
      method: "POST",
      body: { email: "noexiste@test.com" },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.ok).toBe(true)
    expect(resend.emails.send).not.toHaveBeenCalled()
  })

  it("rechaza sin email", async () => {
    const { POST } = await import("@/app/api/auth/forgot-password/route")
    const req = createRequest("/api/auth/forgot-password", {
      method: "POST",
      body: {},
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})

describe("POST /api/auth/reset-password", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("restablece contraseña con token válido", async () => {
    vi.mocked(prisma.passwordResetToken.findUnique).mockResolvedValue({
      id: 1, email: "test@test.com", token: "valid_token",
      expiresAt: new Date(Date.now() + 3600000),
    } as never)
    vi.mocked(prisma.customer.update).mockResolvedValue({} as never)
    vi.mocked(prisma.passwordResetToken.delete).mockResolvedValue({} as never)

    const { POST } = await import("@/app/api/auth/reset-password/route")
    const req = createRequest("/api/auth/reset-password", {
      method: "POST",
      body: { token: "valid_token", password: "nuevapassword" },
    })
    const res = await POST(req)
    const data = await res.json()

    expect(data.ok).toBe(true)
    expect(bcrypt.hash).toHaveBeenCalledWith("nuevapassword", 12)
    expect(prisma.passwordResetToken.delete).toHaveBeenCalled()
  })

  it("rechaza token expirado", async () => {
    vi.mocked(prisma.passwordResetToken.findUnique).mockResolvedValue({
      id: 1, email: "test@test.com", token: "expired",
      expiresAt: new Date(Date.now() - 1000),
    } as never)

    const { POST } = await import("@/app/api/auth/reset-password/route")
    const req = createRequest("/api/auth/reset-password", {
      method: "POST",
      body: { token: "expired", password: "nuevapassword" },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it("rechaza token inexistente", async () => {
    vi.mocked(prisma.passwordResetToken.findUnique).mockResolvedValue(null)

    const { POST } = await import("@/app/api/auth/reset-password/route")
    const req = createRequest("/api/auth/reset-password", {
      method: "POST",
      body: { token: "noexiste", password: "nuevapassword" },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
