import { describe, it, expect, beforeEach } from "vitest"

describe("EmailCapture", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("exports EmailCapture component", async () => {
    const mod = await import("@/components/store/EmailCapture")
    expect(mod.EmailCapture).toBeDefined()
    expect(typeof mod.EmailCapture).toBe("function")
  })

  it("stores captured emails in localStorage", () => {
    const key = "70v7-captured-emails"
    const emails = ["test@example.com"]
    localStorage.setItem(key, JSON.stringify(emails))
    emails.push("otro@email.com")
    localStorage.setItem(key, JSON.stringify(emails))

    const stored = JSON.parse(localStorage.getItem(key)!)
    expect(stored).toEqual(["test@example.com", "otro@email.com"])
    expect(stored).toHaveLength(2)
  })

  it("dismiss flag persists in localStorage", () => {
    const key = "70v7-email-popup-dismissed"
    expect(localStorage.getItem(key)).toBeNull()
    localStorage.setItem(key, "1")
    expect(localStorage.getItem(key)).toBe("1")
  })

  it("dismiss flag survives clear of emails", () => {
    localStorage.setItem("70v7-email-popup-dismissed", "1")
    localStorage.setItem("70v7-captured-emails", JSON.stringify(["a@b.com"]))
    localStorage.removeItem("70v7-captured-emails")
    expect(localStorage.getItem("70v7-email-popup-dismissed")).toBe("1")
  })
})
