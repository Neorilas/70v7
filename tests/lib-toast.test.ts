import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { useToastStore, showCartToast, type Toast } from "@/lib/toast"

describe("toast store", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useToastStore.setState({ toasts: [] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("addToast añade un toast con id generado", () => {
    useToastStore.getState().addToast({
      type: "success",
      message: "Test",
    })
    const toasts = useToastStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0].type).toBe("success")
    expect(toasts[0].message).toBe("Test")
    expect(toasts[0].id).toBeTruthy()
  })

  it("removeToast elimina por id", () => {
    useToastStore.getState().addToast({ type: "info", message: "A" })
    useToastStore.getState().addToast({ type: "info", message: "B" })
    const id = useToastStore.getState().toasts[0].id
    useToastStore.getState().removeToast(id)
    const toasts = useToastStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0].message).toBe("B")
  })

  it("auto-remove tras 3 segundos", () => {
    useToastStore.getState().addToast({ type: "success", message: "Temporal" })
    expect(useToastStore.getState().toasts).toHaveLength(1)
    vi.advanceTimersByTime(3000)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it("múltiples toasts se apilan", () => {
    useToastStore.getState().addToast({ type: "success", message: "Uno" })
    useToastStore.getState().addToast({ type: "error", message: "Dos" })
    useToastStore.getState().addToast({ type: "info", message: "Tres" })
    expect(useToastStore.getState().toasts).toHaveLength(3)
  })

  it("cada toast tiene su propio timer de auto-remove", () => {
    useToastStore.getState().addToast({ type: "success", message: "Primero" })
    vi.advanceTimersByTime(1500)
    useToastStore.getState().addToast({ type: "success", message: "Segundo" })
    vi.advanceTimersByTime(1500)
    expect(useToastStore.getState().toasts).toHaveLength(1)
    expect(useToastStore.getState().toasts[0].message).toBe("Segundo")
    vi.advanceTimersByTime(1500)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it("removeToast con id inexistente no falla", () => {
    useToastStore.getState().addToast({ type: "info", message: "X" })
    useToastStore.getState().removeToast("no-existe")
    expect(useToastStore.getState().toasts).toHaveLength(1)
  })

  it("addToast incluye imageUrl y detail opcionales", () => {
    useToastStore.getState().addToast({
      type: "success",
      message: "Con imagen",
      imageUrl: "/img.jpg",
      detail: "Talla M",
    })
    const toast = useToastStore.getState().toasts[0]
    expect(toast.imageUrl).toBe("/img.jpg")
    expect(toast.detail).toBe("Talla M")
  })
})

describe("showCartToast", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useToastStore.setState({ toasts: [] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("crea toast de carrito con nombre, talla e imagen", () => {
    showCartToast({
      productName: "Camiseta 70v7",
      size: "L",
      imageUrl: "/camiseta.jpg",
    })
    const toast = useToastStore.getState().toasts[0]
    expect(toast.type).toBe("success")
    expect(toast.message).toBe("Camiseta 70v7")
    expect(toast.detail).toBe("Talla: L")
    expect(toast.imageUrl).toBe("/camiseta.jpg")
  })

  it("sin talla no incluye detail", () => {
    showCartToast({
      productName: "Producto",
      size: null,
      imageUrl: "/img.jpg",
    })
    const toast = useToastStore.getState().toasts[0]
    expect(toast.detail).toBeUndefined()
  })
})
