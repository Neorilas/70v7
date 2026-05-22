import { cn } from "@/lib/utils"

interface BadgeProps {
  variant?: "default" | "new" | "soldout" | "sale"
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 text-[10px] font-cinzel font-bold uppercase tracking-widest",
        {
          "bg-gold text-bg": variant === "default" || variant === "new",
          "bg-muted text-cream/60": variant === "soldout",
          "bg-crimson text-white": variant === "sale",
        },
        className
      )}
    >
      {children}
    </span>
  )
}
