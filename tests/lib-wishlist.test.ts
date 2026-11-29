import { describe, it, expect, beforeEach } from "vitest"
import { useWishlist } from "@/lib/wishlist"

const mockItem = {
  productId: 10,
  slug: "camiseta-dragon",
  name: "Camiseta Dragon",
  price: 29.99,
  imageUrl: "/images/test.jpg",
}

describe("wishlist store", () => {
  beforeEach(() => {
    useWishlist.setState({ items: [] })
  })

  it("empieza vacío", () => {
    const state = useWishlist.getState()
    expect(state.items).toEqual([])
  })

  it("addItem añade un producto", () => {
    useWishlist.getState().addItem(mockItem)
    const state = useWishlist.getState()
    expect(state.items).toHaveLength(1)
    expect(state.items[0].productId).toBe(10)
  })

  it("addItem no duplica si ya existe", () => {
    useWishlist.getState().addItem(mockItem)
    useWishlist.getState().addItem(mockItem)
    expect(useWishlist.getState().items).toHaveLength(1)
  })

  it("removeItem elimina un producto", () => {
    useWishlist.getState().addItem(mockItem)
    useWishlist.getState().removeItem(10)
    expect(useWishlist.getState().items).toHaveLength(0)
  })

  it("removeItem no falla si no existe", () => {
    useWishlist.getState().removeItem(999)
    expect(useWishlist.getState().items).toHaveLength(0)
  })

  it("toggleItem añade si no existe", () => {
    useWishlist.getState().toggleItem(mockItem)
    expect(useWishlist.getState().items).toHaveLength(1)
  })

  it("toggleItem quita si ya existe", () => {
    useWishlist.getState().addItem(mockItem)
    useWishlist.getState().toggleItem(mockItem)
    expect(useWishlist.getState().items).toHaveLength(0)
  })

  it("isInWishlist devuelve true si está", () => {
    useWishlist.getState().addItem(mockItem)
    expect(useWishlist.getState().isInWishlist(10)).toBe(true)
  })

  it("isInWishlist devuelve false si no está", () => {
    expect(useWishlist.getState().isInWishlist(10)).toBe(false)
  })

  it("totalItems cuenta correctamente", () => {
    useWishlist.getState().addItem(mockItem)
    useWishlist.getState().addItem({ ...mockItem, productId: 20, slug: "otra" })
    expect(useWishlist.getState().totalItems()).toBe(2)
  })

  it("clearWishlist vacía todo", () => {
    useWishlist.getState().addItem(mockItem)
    useWishlist.getState().addItem({ ...mockItem, productId: 20, slug: "otra" })
    useWishlist.getState().clearWishlist()
    expect(useWishlist.getState().items).toHaveLength(0)
  })

  it("múltiples productos se mantienen independientes", () => {
    const item2 = { ...mockItem, productId: 20, slug: "camiseta-angel", name: "Camiseta Angel" }
    useWishlist.getState().addItem(mockItem)
    useWishlist.getState().addItem(item2)
    useWishlist.getState().removeItem(10)
    const items = useWishlist.getState().items
    expect(items).toHaveLength(1)
    expect(items[0].productId).toBe(20)
  })
})
