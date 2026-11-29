import { NextResponse } from "next/server"
import {
  getFeedProducts,
  getShippingSettings,
  resolveImageUrl,
} from "@/app/api/feed/products/route"

export async function GET() {
  try {
    const baseUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"
    ).replace(/\/$/, "")

    const [products, shipping] = await Promise.all([
      getFeedProducts(),
      getShippingSettings(),
    ])

    const items = products.map((product) => {
      const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
      const rawPrice = product.price.toNumber()
      const rawComparePrice = product.comparePrice?.toNumber() ?? null

      let price: number
      let salePrice: number | null = null
      if (rawComparePrice && rawComparePrice > rawPrice) {
        price = rawComparePrice
        salePrice = rawPrice
      } else {
        price = rawPrice
      }

      const description = (product.shortDesc || product.description || "")
        .replace(/<[^>]*>/g, "")
        .slice(0, 5000)

      const imageUrl =
        product.images.length > 0
          ? resolveImageUrl(baseUrl, product.images[0].url)
          : ""

      const shippingCost =
        rawPrice >= shipping.freeShippingThreshold
          ? 0
          : shipping.shippingPrice

      return {
        id: product.id,
        title: product.name,
        description,
        link: `${baseUrl}/tienda/${product.slug}`,
        image_link: imageUrl,
        availability: totalStock > 0 ? "in stock" : "out of stock",
        price: `${price.toFixed(2)} EUR`,
        sale_price: salePrice ? `${salePrice.toFixed(2)} EUR` : undefined,
        brand: "70v7",
        condition: "new",
        product_type: product.collection
          ? `Ropa > ${product.collection.name}`
          : "Ropa",
        google_product_category:
          "Ropa y accesorios > Ropa > Camisetas",
        shipping: {
          country: "ES",
          price: `${shippingCost.toFixed(2)} EUR`,
        },
        item_group_id: product.id,
      }
    })

    return NextResponse.json(
      { products: items, total: items.length },
      {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      },
    )
  } catch {
    return NextResponse.json(
      { error: "Error generando feed de productos" },
      { status: 500 },
    )
  }
}
