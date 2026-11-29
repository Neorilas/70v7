import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

interface FeedProduct {
  id: number
  slug: string
  name: string
  description: string | null
  shortDesc: string | null
  price: { toNumber(): number }
  comparePrice: { toNumber(): number } | null
  collection: { name: string } | null
  images: { url: string }[]
  variants: { stock: number }[]
}

interface ShippingSettings {
  shippingPrice: number
  freeShippingThreshold: number
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function resolveImageUrl(base: string, url: string): string {
  if (url.startsWith("http")) return url
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`
}

async function getShippingSettings(): Promise<ShippingSettings> {
  const settings = await prisma.storeSetting.findMany({
    where: { keyName: { in: ["shipping_price", "free_shipping_threshold"] } },
  })
  const map = Object.fromEntries(settings.map((s) => [s.keyName, s.value]))
  return {
    shippingPrice: parseFloat(map.shipping_price || "4.99"),
    freeShippingThreshold: parseFloat(map.free_shipping_threshold || "60"),
  }
}

async function getFeedProducts(): Promise<FeedProduct[]> {
  return prisma.product.findMany({
    where: {
      active: true,
      images: { some: {} },
    },
    include: {
      images: { where: { isMain: true }, take: 1 },
      variants: { where: { active: true }, select: { stock: true } },
      collection: { select: { name: true } },
    },
    orderBy: { sortOrder: "asc" },
  }) as unknown as FeedProduct[]
}

function buildProductItem(
  product: FeedProduct,
  baseUrl: string,
  shipping: ShippingSettings,
): string {
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
  const availability = totalStock > 0 ? "in stock" : "out of stock"

  const rawPrice = product.price.toNumber()
  const rawComparePrice = product.comparePrice?.toNumber() ?? null

  let displayPrice: number
  let salePrice: number | null = null
  if (rawComparePrice && rawComparePrice > rawPrice) {
    displayPrice = rawComparePrice
    salePrice = rawPrice
  } else {
    displayPrice = rawPrice
  }

  const description = (product.shortDesc || product.description || "")
    .replace(/<[^>]*>/g, "")
    .slice(0, 5000)

  const imageUrl =
    product.images.length > 0
      ? resolveImageUrl(baseUrl, product.images[0].url)
      : ""

  const link = `${baseUrl}/tienda/${product.slug}`
  const productType = product.collection
    ? `Ropa > ${product.collection.name}`
    : "Ropa"

  const shippingCost =
    rawPrice >= shipping.freeShippingThreshold
      ? 0
      : shipping.shippingPrice

  const lines = [
    `    <item>`,
    `      <g:id>${product.id}</g:id>`,
    `      <g:title>${escapeXml(product.name)}</g:title>`,
    `      <g:description>${escapeXml(description)}</g:description>`,
    `      <g:link>${escapeXml(link)}</g:link>`,
    `      <g:image_link>${escapeXml(imageUrl)}</g:image_link>`,
    `      <g:availability>${availability}</g:availability>`,
    `      <g:price>${displayPrice.toFixed(2)} EUR</g:price>`,
  ]

  if (salePrice !== null) {
    lines.push(
      `      <g:sale_price>${salePrice.toFixed(2)} EUR</g:sale_price>`,
    )
  }

  lines.push(
    `      <g:brand>70v7</g:brand>`,
    `      <g:condition>new</g:condition>`,
    `      <g:product_type>${escapeXml(productType)}</g:product_type>`,
    `      <g:google_product_category>Ropa y accesorios &gt; Ropa &gt; Camisetas</g:google_product_category>`,
    `      <g:shipping>`,
    `        <g:country>ES</g:country>`,
    `        <g:price>${shippingCost.toFixed(2)} EUR</g:price>`,
    `      </g:shipping>`,
    `      <g:item_group_id>${product.id}</g:item_group_id>`,
    `    </item>`,
  )

  return lines.join("\n")
}

export async function GET() {
  try {
    const baseUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"
    ).replace(/\/$/, "")

    const [products, shipping] = await Promise.all([
      getFeedProducts(),
      getShippingSettings(),
    ])

    const items = products.map((p) => buildProductItem(p, baseUrl, shipping))

    const xml = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">`,
      `  <channel>`,
      `    <title>70v7 — Productos</title>`,
      `    <link>${baseUrl}</link>`,
      `    <description>Feed de productos 70v7 para Google Merchant Center</description>`,
      ...items,
      `  </channel>`,
      `</rss>`,
    ].join("\n")

    return new NextResponse(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    })
  } catch {
    return NextResponse.json(
      { error: "Error generando feed de productos" },
      { status: 500 },
    )
  }
}

export { getFeedProducts, getShippingSettings, buildProductItem, resolveImageUrl, escapeXml }
