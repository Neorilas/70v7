import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

describe("GoogleAnalytics", () => {
  const originalEnv = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = originalEnv
    } else {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
    }
    vi.resetModules()
  })

  it("exports GoogleAnalytics component", async () => {
    const mod = await import("@/components/analytics/GoogleAnalytics")
    expect(mod.GoogleAnalytics).toBeDefined()
    expect(typeof mod.GoogleAnalytics).toBe("function")
  })

  it("returns null when no GA_MEASUREMENT_ID", async () => {
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
    vi.resetModules()
    const mod = await import("@/components/analytics/GoogleAnalytics")
    const result = mod.GoogleAnalytics()
    expect(result).toBeNull()
  })

  it("returns elements when GA_MEASUREMENT_ID is set", async () => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TEST123"
    vi.resetModules()
    const mod = await import("@/components/analytics/GoogleAnalytics")
    const result = mod.GoogleAnalytics()
    expect(result).not.toBeNull()
  })
})
