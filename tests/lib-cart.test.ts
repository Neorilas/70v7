import { describe, it, expect, beforeEach } from "vitest"
import { useCart } from "@/lib/cart"

const mockItem = {
  variantId: 1,
  productId: 10,
  productName: "Camiseta Dragon",
  productSlug: "camiseta-dragon",
  imageUrl: "/images/test.jpg",
  size: "M",
  color: "Negro",
  price: 29.99,
}

describe("cart store", () => {
  beforeEach(() => {
    useCart.setState({ items: [], isOpen: false })
  })

  it("empieza vacío", () => {
    const state = useCart.getState()
    expect(state.items).toEqual([])
    expect(state.isOpen).toBe(false)
  })

  it("addItem añade un producto", () => {
    useCart.getState().addItem(mockItem)
    const state = useCart.getState()
    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantity).toBe(1)
    expect(state.items[0].variantId).toBe(1)
  })

  it("addItem con quantity personalizada", () => {
    useCart.getState().addItem(mockItem, 3)
    expect(useCart.getState().items[0].quantity).toBe(3)
  })

  it("addItem incrementa quantity si ya existe", () => {
    useCart.getState().addItem(mockItem)
    useCart.getState().addItem(mockItem, 2)
    const items = useCart.getState().items
    expect(items).toHaveLength(1)
    expect(items[0].quantity).toBe(3)
  })

  it("addItem abre el carrito", () => {
    useCart.getState().addItem(mockItem)
    expect(useCart.getState().isOpen).toBe(true)
  })

  it("removeItem elimina un producto", () => {
    useCart.getState().addItem(mockItem)
    useCart.getState().removeItem(1)
    expect(useCart.getState().items).toHaveLength(0)
  })

  it("updateQuantity cambia la cantidad", () => {
    useCart.getState().addItem(mockItem)
    useCart.getState().updateQuantity(1, 5)
    expect(useCart.getState().items[0].quantity).toBe(5)
  })

  it("updateQuantity con 0 elimina el item", () => {
    useCart.getState().addItem(mockItem)
    useCart.getState().updateQuantity(1, 0)
    expect(useCart.getState().items).toHaveLength(0)
  })

  it("updateQuantity con negativo elimina el item", () => {
    useCart.getState().addItem(mockItem)
    useCart.getState().updateQuantity(1, -1)
    expect(useCart.getState().items).toHaveLength(0)
  })

  it("clearCart vacía todo", () => {
    useCart.getState().addItem(mockItem)
    useCart.getState().addItem({ ...mockItem, variantId: 2 })
    useCart.getState().clearCart()
    expect(useCart.getState().items).toHaveLength(0)
  })

  it("toggleCart alterna isOpen", () => {
    expect(useCart.getState().isOpen).toBe(false)
    useCart.getState().toggleCart()
    expect(useCart.getState().isOpen).toBe(true)
    useCart.getState().toggleCart()
    expect(useCart.getState().isOpen).toBe(false)
  })

  it("openCart / closeCart", () => {
    useCart.getState().openCart()
    expect(useCart.getState().isOpen).toBe(true)
    useCart.getState().closeCart()
    expect(useCart.getState().isOpen).toBe(false)
  })

  it("totalItems suma cantidades", () => {
    useCart.getState().addItem(mockItem, 2)
    useCart.getState().addItem({ ...mockItem, variantId: 2 }, 3)
    expect(useCart.getState().totalItems()).toBe(5)
  })

  it("subtotal calcula precio × cantidad", () => {
    useCart.getState().addItem(mockItem, 2)
    expect(useCart.getState().subtotal()).toBeCloseTo(59.98)
  })

  it("subtotal con múltiples items", () => {
    useCart.getState().addItem(mockItem, 1)
    useCart.getState().addItem({ ...mockItem, variantId: 2, price: 10 }, 3)
    expect(useCart.getState().subtotal()).toBeCloseTo(59.99)
  })
})
