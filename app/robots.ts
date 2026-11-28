import type { MetadataRoute } from "next"

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://70v7.es"

export default function robots(): MetadataRoute.Robots {
  const isProduction = BASE.includes("70v7.es")

  if (!isProduction) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    }
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/cuenta/", "/checkout/", "/login", "/registro", "/recuperar"],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  }
}
