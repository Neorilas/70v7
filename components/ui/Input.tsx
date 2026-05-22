import { InputHTMLAttributes, forwardRef } from "react"
import { cn } from "@/lib/utils"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={id} className="block text-sm text-cream/80 font-crimson">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "w-full bg-surface border border-border px-4 py-3 text-cream placeholder:text-muted focus:border-gold focus:outline-none transition-colors font-crimson",
            error && "border-crimson",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-crimson">{error}</p>}
      </div>
    )
  }
)

Input.displayName = "Input"
export { Input }
