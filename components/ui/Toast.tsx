"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useToastStore, type Toast } from "@/lib/toast"

function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useToastStore((s) => s.removeToast)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
  }, [])

  function handleDismiss() {
    setVisible(false)
    setTimeout(() => removeToast(toast.id), 200)
  }

  const borderColor =
    toast.type === "success"
      ? "border-gold/30"
      : toast.type === "error"
        ? "border-crimson/40"
        : "border-muted/30"

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex items-center gap-3 max-w-[360px] w-full
        bg-surface border ${borderColor} rounded-lg
        p-3 shadow-lg
        transition-all duration-200 ease-out
        ${visible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"}
      `}
    >
      {toast.imageUrl && (
        <Image
          src={toast.imageUrl}
          alt=""
          width={40}
          height={40}
          className="rounded object-cover shrink-0"
        />
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground flex items-center gap-1.5">
          {toast.type === "success" && (
            <span className="text-gold shrink-0">✓</span>
          )}
          <span className="truncate">{toast.message}</span>
        </p>
        {toast.detail && (
          <p className="text-xs text-muted mt-0.5">{toast.detail}</p>
        )}
      </div>

      <button
        onClick={handleDismiss}
        className="shrink-0 text-muted hover:text-foreground transition-colors p-0.5"
        aria-label="Cerrar notificación"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 3l8 8M11 3l-8 8" />
        </svg>
      </button>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 items-end max-md:left-4 max-md:right-4 max-md:items-center">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
