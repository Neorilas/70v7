"use client"

import { useParams } from "next/navigation"
import { ProductForm } from "@/components/admin/ProductForm"

export default function EditProductPage() {
  const params = useParams()
  const productId = parseInt(params.id as string)

  return (
    <>
      <h1 className="font-cinzel text-2xl font-bold text-cream mb-6">Editar producto</h1>
      <ProductForm productId={productId} />
    </>
  )
}
