import { describe, it, expect } from "vitest"
import { cn, formatPrice, generateOrderNumber, slugify } from "@/lib/utils"

describe("cn", () => {
  it("combina clases", () => {
    expect(cn("a", "b")).toBe("a b")
  })

  it("resuelve conflictos de Tailwind", () => {
    expect(cn("px-4", "px-6")).toBe("px-6")
  })

  it("ignora falsy values", () => {
    expect(cn("a", false && "b", null, undefined, "c")).toBe("a c")
  })

  it("sin argumentos devuelve vacío", () => {
    expect(cn()).toBe("")
  })
})

describe("formatPrice", () => {
  it("formatea número como EUR", () => {
    const result = formatPrice(29.99)
    expect(result).toContain("29,99")
    expect(result).toContain("€")
  })

  it("formatea string numérico", () => {
    const result = formatPrice("15.50")
    expect(result).toContain("15,50")
  })

  it("formatea cero", () => {
    const result = formatPrice(0)
    expect(result).toContain("0,00")
  })

  it("formatea número entero", () => {
    const result = formatPrice(100)
    expect(result).toContain("100,00")
  })
})

describe("generateOrderNumber", () => {
  it("tiene el formato 70V7-AAMM-XXXXXX", () => {
    const num = generateOrderNumber()
    expect(num).toMatch(/^70V7-\d{4}-[A-Z0-9]{6}$/)
  })

  it("genera valores únicos", () => {
    const nums = new Set(Array.from({ length: 100 }, () => generateOrderNumber()))
    expect(nums.size).toBe(100)
  })

  it("contiene año y mes actuales", () => {
    const now = new Date()
    const year = now.getFullYear().toString().slice(-2)
    const month = (now.getMonth() + 1).toString().padStart(2, "0")
    const num = generateOrderNumber()
    expect(num).toContain(`${year}${month}`)
  })
})

describe("slugify", () => {
  it("convierte a minúsculas con guiones", () => {
    expect(slugify("Hola Mundo")).toBe("hola-mundo")
  })

  it("elimina tildes", () => {
    expect(slugify("Señor de la Creación")).toBe("senor-de-la-creacion")
  })

  it("elimina caracteres especiales", () => {
    expect(slugify("Camiseta 70×7!")).toBe("camiseta-70-7")
  })

  it("sin guiones al inicio ni al final", () => {
    expect(slugify("-hola-")).toBe("hola")
  })

  it("colapsa múltiples guiones", () => {
    expect(slugify("a   b---c")).toBe("a-b-c")
  })
})
