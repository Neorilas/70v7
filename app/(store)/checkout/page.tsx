import type { Metadata } from "next"
import { CheckoutForm } from "@/components/store/CheckoutForm"

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
}

export default function CheckoutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-cinzel text-2xl tracking-widest uppercase text-cream mb-8">
        Checkout
      </h1>
      <CheckoutForm />
    </div>
  )
}
