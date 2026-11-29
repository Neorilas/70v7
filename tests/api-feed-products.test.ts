import { describe, it, expect, vi, beforeEach } from "vitest"
import { prisma } from "@/lib/db"
import { createRequest } from "./helpers/request"

const mockProducts = [
  {
    id: 1,
    slug: "camiseta-san-miguel",
    name: "Camiseta San Miguel",
    description: "<p>Camiseta con estampado de San Miguel Arcángel</p>",
    shortDesc: "Camiseta San Miguel Arcángel",
    price: { toNumber: () => 29.99 },
    comparePrice: null,
    collection: { name: "Santos" },
    images: [{ url: "/images/productos/camiseta-san-miguel/main.jpg" }],
    variants: [
      { stock: 10 },
      { stock: 5 },
    ],
  },
  {
    id: 2,
    slug: "camiseta-cruz",
    name: "Camiseta Cruz",
    description: null,
    shortDesc: null,
    price: { toNumber: () => 24.99 },
    comparePrice: { toNumber: () => 34.99 },
    collection: null,
    images: [{ url: "https://cdn.example.com/cruz.jpg" }],
    variants: [
      { stock: 0 },
    ],
  },
]

const mockSettings = [
  { keyName: "shipping_price", value: "4.99" },
  { keyName: "free_shipping_threshold", value: "60" },
]

describe("GET /api/feed/products (XML)", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.mocked(prisma.product.findMany).mockResolvedValue(mockProducts as never)
    vi.mocked(prisma.storeSetting.findMany).mockResolvedValue(mockSettings as never)
    process.env.NEXT_PUBLIC_SITE_URL = "https://70v7.es"
  })

  it("devuelve XML válido con Content-Type correcto", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()

    expect(res.status).toBe(200)
    expect(res.headers.get("Content-Type")).toBe("application/xml; charset=utf-8")

    const xml = await res.text()
    expect(xml).toContain('<?xml version="1.0"')
    expect(xml).toContain('xmlns:g="http://base.google.com/ns/1.0"')
  })

  it("incluye todos los campos requeridos por Google Merchant", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("<g:id>1</g:id>")
    expect(xml).toContain("<g:title>Camiseta San Miguel</g:title>")
    expect(xml).toContain("<g:description>Camiseta San Miguel Arcángel</g:description>")
    expect(xml).toContain("<g:link>https://70v7.es/tienda/camiseta-san-miguel</g:link>")
    expect(xml).toContain("<g:image_link>https://70v7.es/images/productos/camiseta-san-miguel/main.jpg</g:image_link>")
    expect(xml).toContain("<g:availability>in stock</g:availability>")
    expect(xml).toContain("<g:price>29.99 EUR</g:price>")
    expect(xml).toContain("<g:brand>70v7</g:brand>")
    expect(xml).toContain("<g:condition>new</g:condition>")
    expect(xml).toContain("<g:product_type>Ropa &gt; Santos</g:product_type>")
    expect(xml).toContain("<g:item_group_id>1</g:item_group_id>")
  })

  it("calcula sale_price cuando comparePrice > price", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("<g:id>2</g:id>")
    expect(xml).toContain("<g:price>34.99 EUR</g:price>")
    expect(xml).toContain("<g:sale_price>24.99 EUR</g:sale_price>")
  })

  it("no incluye sale_price si no hay comparePrice", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    const product1Block = xml.split("<g:id>1</g:id>")[1].split("</item>")[0]
    expect(product1Block).not.toContain("<g:sale_price>")
  })

  it("marca out of stock cuando no hay stock", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    const product2Block = xml.split("<g:id>2</g:id>")[1].split("</item>")[0]
    expect(product2Block).toContain("<g:availability>out of stock</g:availability>")
  })

  it("resuelve URLs de imagen relativas y absolutas correctamente", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("<g:image_link>https://70v7.es/images/productos/camiseta-san-miguel/main.jpg</g:image_link>")
    expect(xml).toContain("<g:image_link>https://cdn.example.com/cruz.jpg</g:image_link>")
  })

  it("incluye envío con precio de settings", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("<g:country>ES</g:country>")
    expect(xml).toContain("<g:price>4.99 EUR</g:price>")
  })

  it("envío gratis cuando precio >= umbral", async () => {
    const expensiveProducts = [
      {
        ...mockProducts[0],
        price: { toNumber: () => 65.00 },
      },
    ]
    vi.mocked(prisma.product.findMany).mockResolvedValue(expensiveProducts as never)

    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    const shippingBlock = xml.split("<g:shipping>")[1].split("</g:shipping>")[0]
    expect(shippingBlock).toContain("<g:price>0.00 EUR</g:price>")
  })

  it("product_type usa nombre de colección o 'Ropa' por defecto", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("<g:product_type>Ropa &gt; Santos</g:product_type>")
    expect(xml).toContain("<g:product_type>Ropa</g:product_type>")
  })

  it("escapa caracteres especiales en XML", async () => {
    const productsWithSpecialChars = [
      {
        ...mockProducts[0],
        name: 'Camiseta "Ángel & Demonio"',
        shortDesc: "Texto con <html> y 'comillas'",
      },
    ]
    vi.mocked(prisma.product.findMany).mockResolvedValue(productsWithSpecialChars as never)

    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("Camiseta &quot;Ángel &amp; Demonio&quot;")
    expect(xml).toContain("Texto con  y &apos;comillas&apos;")
  })

  it("tiene Cache-Control de 1 hora", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()

    expect(res.headers.get("Cache-Control")).toBe("public, max-age=3600, s-maxage=3600")
  })

  it("devuelve 500 si falla la BD", async () => {
    vi.mocked(prisma.product.findMany).mockRejectedValue(new Error("DB error"))

    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe("Error generando feed de productos")
  })

  it("trunca descripciones a 5000 caracteres", async () => {
    const longDesc = "A".repeat(6000)
    const productsWithLongDesc = [
      {
        ...mockProducts[0],
        shortDesc: longDesc,
      },
    ]
    vi.mocked(prisma.product.findMany).mockResolvedValue(productsWithLongDesc as never)

    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    const descMatch = xml.match(/<g:description>(.*?)<\/g:description>/)
    expect(descMatch).not.toBeNull()
    expect(descMatch![1].length).toBe(5000)
  })

  it("strip HTML de las descripciones", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    const product1Block = xml.split("<g:id>1</g:id>")[1].split("</item>")[0]
    expect(product1Block).not.toContain("<p>")
  })

  it("usa shortDesc sobre description", async () => {
    const { GET } = await import("@/app/api/feed/products/route")
    const res = await GET()
    const xml = await res.text()

    expect(xml).toContain("<g:description>Camiseta San Miguel Arcángel</g:description>")
  })
})

describe("GET /api/feed/products.json", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.mocked(prisma.product.findMany).mockResolvedValue(mockProducts as never)
    vi.mocked(prisma.storeSetting.findMany).mockResolvedValue(mockSettings as never)
    process.env.NEXT_PUBLIC_SITE_URL = "https://70v7.es"
  })

  it("devuelve JSON con Content-Type correcto", async () => {
    const { GET } = await import("@/app/api/feed/products.json/route")
    const res = await GET()

    expect(res.status).toBe(200)
    expect(res.headers.get("Content-Type")).toContain("application/json")
  })

  it("incluye todos los productos con campos correctos", async () => {
    const { GET } = await import("@/app/api/feed/products.json/route")
    const res = await GET()
    const data = await res.json()

    expect(data.total).toBe(2)
    expect(data.products).toHaveLength(2)

    const p1 = data.products[0]
    expect(p1.id).toBe(1)
    expect(p1.title).toBe("Camiseta San Miguel")
    expect(p1.description).toBe("Camiseta San Miguel Arcángel")
    expect(p1.link).toBe("https://70v7.es/tienda/camiseta-san-miguel")
    expect(p1.image_link).toBe("https://70v7.es/images/productos/camiseta-san-miguel/main.jpg")
    expect(p1.availability).toBe("in stock")
    expect(p1.price).toBe("29.99 EUR")
    expect(p1.sale_price).toBeUndefined()
    expect(p1.brand).toBe("70v7")
    expect(p1.condition).toBe("new")
    expect(p1.product_type).toBe("Ropa > Santos")
    expect(p1.shipping.country).toBe("ES")
    expect(p1.item_group_id).toBe(1)
  })

  it("calcula sale_price en JSON igual que en XML", async () => {
    const { GET } = await import("@/app/api/feed/products.json/route")
    const res = await GET()
    const data = await res.json()

    const p2 = data.products[1]
    expect(p2.price).toBe("34.99 EUR")
    expect(p2.sale_price).toBe("24.99 EUR")
  })

  it("devuelve 500 si falla la BD", async () => {
    vi.mocked(prisma.product.findMany).mockRejectedValue(new Error("DB error"))

    const { GET } = await import("@/app/api/feed/products.json/route")
    const res = await GET()

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe("Error generando feed de productos")
  })
})
