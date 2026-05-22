"use client"

import { useState, FormEvent } from "react"
import { loadStripe } from "@stripe/stripe-js"
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { useCart } from "@/lib/cart"
import { formatPrice } from "@/lib/utils"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import Image from "next/image"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY!)

interface ShippingData {
  email: string
  name: string
  addressLine1: string
  addressLine2: string
  city: string
  province: string
  postalCode: string
  phone: string
}

export function CheckoutForm() {
  const { items, subtotal, clearCart } = useCart()
  const [step, setStep] = useState<"shipping" | "payment">("shipping")
  const [shipping, setShipping] = useState<ShippingData>({
    email: "",
    name: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    province: "",
    postalCode: "",
    phone: "",
  })
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [orderNumber, setOrderNumber] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const currentSubtotal = subtotal()

  function handleShippingChange(field: keyof ShippingData, value: string) {
    setShipping((prev) => ({ ...prev, [field]: value }))
  }

  async function handleShippingSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const validateRes = await fetch("/api/cart/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      })
      const validateData = await validateRes.json()

      if (!validateData.valid) {
        const unavailable = validateData.items.find((i: { available: boolean }) => !i.available)
        setError(unavailable?.reason || "Algunos productos no estan disponibles")
        setLoading(false)
        return
      }

      const intentRes = await fetch("/api/checkout/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          shipping: {
            name: shipping.name,
            addressLine1: shipping.addressLine1,
            addressLine2: shipping.addressLine2 || undefined,
            city: shipping.city,
            province: shipping.province || undefined,
            postalCode: shipping.postalCode,
            phone: shipping.phone || undefined,
          },
          email: shipping.email,
        }),
      })
      const intentData = await intentRes.json()

      if (!intentRes.ok) {
        setError(intentData.error || "Error al procesar el pedido")
        setLoading(false)
        return
      }

      setClientSecret(intentData.clientSecret)
      setOrderNumber(intentData.orderNumber)
      setStep("payment")
    } catch {
      setError("Error de conexion. Intentalo de nuevo.")
    }
    setLoading(false)
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-muted text-lg mb-4">Tu carrito esta vacio</p>
        <a href="/tienda" className="text-gold hover:text-gold-muted transition-colors text-sm">
          Ir a la tienda &rarr;
        </a>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
      {/* Form */}
      <div className="lg:col-span-3">
        {step === "shipping" && (
          <form onSubmit={handleShippingSubmit} className="space-y-4">
            <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream mb-4">
              Datos de envio
            </h2>

            <Input
              id="email"
              label="Email"
              type="email"
              required
              value={shipping.email}
              onChange={(e) => handleShippingChange("email", e.target.value)}
              placeholder="tu@email.com"
            />
            <Input
              id="name"
              label="Nombre completo"
              required
              value={shipping.name}
              onChange={(e) => handleShippingChange("name", e.target.value)}
            />
            <Input
              id="address1"
              label="Direccion"
              required
              value={shipping.addressLine1}
              onChange={(e) => handleShippingChange("addressLine1", e.target.value)}
              placeholder="Calle, numero, piso..."
            />
            <Input
              id="address2"
              label="Direccion 2 (opcional)"
              value={shipping.addressLine2}
              onChange={(e) => handleShippingChange("addressLine2", e.target.value)}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="city"
                label="Ciudad"
                required
                value={shipping.city}
                onChange={(e) => handleShippingChange("city", e.target.value)}
              />
              <Input
                id="province"
                label="Provincia"
                value={shipping.province}
                onChange={(e) => handleShippingChange("province", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="postalCode"
                label="Codigo postal"
                required
                maxLength={5}
                value={shipping.postalCode}
                onChange={(e) => handleShippingChange("postalCode", e.target.value)}
                placeholder="28001"
              />
              <Input
                id="phone"
                label="Telefono (opcional)"
                type="tel"
                value={shipping.phone}
                onChange={(e) => handleShippingChange("phone", e.target.value)}
              />
            </div>

            {error && (
              <div className="bg-crimson/10 border border-crimson/30 p-3 text-sm text-crimson">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full mt-4" loading={loading}>
              Continuar al pago
            </Button>
          </form>
        )}

        {step === "payment" && clientSecret && (
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: "night",
                variables: {
                  colorPrimary: "#C9A84C",
                  colorBackground: "#141414",
                  colorText: "#F5F0E8",
                  colorDanger: "#8B1A1A",
                  borderRadius: "0px",
                  fontFamily: '"Crimson Pro", serif',
                },
              },
            }}
          >
            <PaymentStep
              orderNumber={orderNumber!}
              onBack={() => setStep("shipping")}
              onSuccess={() => {
                clearCart()
                window.location.href = `/checkout/confirmacion?order=${orderNumber}`
              }}
            />
          </Elements>
        )}
      </div>

      {/* Order summary */}
      <div className="lg:col-span-2">
        <div className="bg-surface border border-border p-6 sticky top-24">
          <h3 className="font-cinzel text-sm tracking-widest uppercase text-cream mb-4">
            Resumen
          </h3>
          <ul className="space-y-3 mb-4">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-3">
                <div className="w-14 h-14 bg-bg relative shrink-0 overflow-hidden">
                  {item.imageUrl && (
                    <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" sizes="56px" />
                  )}
                  <span className="absolute -top-1 -right-1 bg-gold text-bg text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-cream truncate">{item.productName}</p>
                  {(item.size || item.color) && (
                    <p className="text-[10px] text-muted">
                      {[item.size, item.color].filter(Boolean).join(" / ")}
                    </p>
                  )}
                </div>
                <span className="font-mono text-xs text-cream">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-border pt-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-mono text-cream">{formatPrice(currentSubtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Envio</span>
              <span className="font-mono text-cream">
                {currentSubtotal >= 60 ? "Gratis" : formatPrice(4.99)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold pt-2 border-t border-border mt-2">
              <span className="font-cinzel tracking-wider text-cream">Total</span>
              <span className="font-mono text-gold">
                {formatPrice(currentSubtotal + (currentSubtotal >= 60 ? 0 : 4.99))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PaymentStep({
  orderNumber,
  onBack,
  onSuccess,
}: {
  orderNumber: string
  onBack: () => void
  onSuccess: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return

    setProcessing(true)
    setError(null)

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/confirmacion?order=${orderNumber}`,
      },
      redirect: "if_required",
    })

    if (result.error) {
      setError(result.error.message || "Error al procesar el pago")
      setProcessing(false)
    } else if (result.paymentIntent?.status === "succeeded") {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-cinzel text-lg tracking-widest uppercase text-cream">
          Pago
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-muted hover:text-gold transition-colors"
        >
          &larr; Volver
        </button>
      </div>

      <PaymentElement />

      {error && (
        <div className="bg-crimson/10 border border-crimson/30 p-3 text-sm text-crimson">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" loading={processing} disabled={!stripe}>
        Pagar ahora
      </Button>

      <p className="text-[10px] text-muted text-center">
        Tu pago es procesado de forma segura por Stripe.
      </p>
    </form>
  )
}
