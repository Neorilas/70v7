"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface WishlistItem {
  productId: number
  slug: string
  name: string
  price: number
  imageUrl: string
}

interface WishlistState {
  items: WishlistItem[]
  addItem: (item: WishlistItem) => void
  removeItem: (productId: number) => void
  toggleItem: (item: WishlistItem) => void
  isInWishlist: (productId: number) => boolean
  totalItems: () => number
  clearWishlist: () => void
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          if (state.items.some((i) => i.productId === item.productId)) {
            return state
          }
          return { items: [...state.items, item] }
        })
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }))
      },

      toggleItem: (item) => {
        const exists = get().items.some((i) => i.productId === item.productId)
        if (exists) {
          get().removeItem(item.productId)
        } else {
          get().addItem(item)
        }
      },

      isInWishlist: (productId) =>
        get().items.some((i) => i.productId === productId),

      totalItems: () => get().items.length,

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "70v7-wishlist",
      partialize: (state) => ({ items: state.items }),
    }
  )
)
