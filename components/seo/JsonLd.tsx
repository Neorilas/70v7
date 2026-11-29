const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

interface JsonLdProps {
  data: Record<string, unknown>
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "70v7",
    url: BASE,
    logo: `${BASE}/images/logo.png`,
    description: "Ropa católica con estética friki. Camisetas únicas que mezclan fe y cultura pop.",
    sameAs: [
      process.env.NEXT_PUBLIC_INSTAGRAM_URL,
      process.env.NEXT_PUBLIC_TIKTOK_URL,
      process.env.NEXT_PUBLIC_YOUTUBE_URL,
    ].filter(Boolean),
  }
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "70v7",
    url: BASE,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${BASE}/tienda?search={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  }
}

interface ProductJsonLdProps {
  name: string
  description: string | null
  slug: string
  price: number
  comparePrice: number | null
  image: string | null
  inStock: boolean
  sku: string | null
  collection: string | null
}

export function productJsonLd(p: ProductJsonLdProps) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || `${p.name} — Ropa católica 70v7`,
    url: `${BASE}/tienda/${p.slug}`,
    image: p.image ? (p.image.startsWith("http") ? p.image : `${BASE}${p.image}`) : undefined,
    sku: p.sku || p.slug,
    brand: { "@type": "Brand", name: "70v7" },
    offers: {
      "@type": "Offer",
      url: `${BASE}/tienda/${p.slug}`,
      priceCurrency: "EUR",
      price: p.price.toFixed(2),
      ...(p.comparePrice && p.comparePrice > p.price
        ? { priceValidUntil: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0] }
        : {}),
      availability: p.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "70v7" },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "ES",
        },
      },
    },
    ...(p.collection ? { category: p.collection } : {}),
  }
}

interface BreadcrumbItem {
  name: string
  url: string
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

interface BlogArticleJsonLdProps {
  title: string
  slug: string
  excerpt: string | null
  coverImage: string | null
  publishedAt: string
  updatedAt: string
}

export function blogArticleJsonLd(p: BlogArticleJsonLdProps) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.excerpt || `${p.title} — Blog 70v7`,
    url: `${BASE}/blog/${p.slug}`,
    image: p.coverImage
      ? (p.coverImage.startsWith("http") ? p.coverImage : `${BASE}${p.coverImage}`)
      : undefined,
    datePublished: p.publishedAt,
    dateModified: p.updatedAt,
    author: { "@type": "Organization", name: "70v7", url: BASE },
    publisher: {
      "@type": "Organization",
      name: "70v7",
      logo: { "@type": "ImageObject", url: `${BASE}/images/logo.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE}/blog/${p.slug}` },
  }
}

interface CollectionJsonLdProps {
  name: string
  description: string | null
  slug: string
  products: { name: string; slug: string; url?: string }[]
}

export function collectionJsonLd(c: CollectionJsonLdProps) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: c.name,
    description: c.description || `Colección ${c.name} — 70v7`,
    url: `${BASE}/colecciones/${c.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: c.products.length,
      itemListElement: c.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: `${BASE}/tienda/${p.slug}`,
      })),
    },
  }
}
