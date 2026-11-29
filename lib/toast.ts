"use client"

import { create } from "zustand"

export interface Toast {
  id: string
  type: "success" | "error" | "info"
  message: string
  imageUrl?: string
  detail?: string
}

interface ToastState {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, "id">) => void
  removeToast: (id: string) => void
}

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = crypto.randomUUID()
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }))
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }))
    }, 3000)
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },
}))

export function showCartToast({
  productName,
  size,
  imageUrl,
}: {
  productName: string
  size: string | null
  imageUrl: string
}) {
  useToastStore.getState().addToast({
    type: "success",
    message: productName,
    imageUrl,
    detail: size ? `Talla: ${size}` : undefined,
  })
}
