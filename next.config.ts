import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1200, 1920],
    minimumCacheTTL: 31536000,
  },
  async redirects() {
    return [
      // WooCommerce /shop/ → /tienda
      {
        source: "/shop",
        destination: "/tienda",
        permanent: true,
      },
      {
        source: "/shop/:path*",
        destination: "/tienda",
        permanent: true,
      },
      // WooCommerce /categoria-producto/:slug → /colecciones/:slug
      {
        source: "/categoria-producto/:slug",
        destination: "/colecciones/:slug",
        permanent: true,
      },
      {
        source: "/categoria-producto/:slug/:rest*",
        destination: "/colecciones/:slug",
        permanent: true,
      },
      // WooCommerce /product/:slug → /tienda/:slug
      {
        source: "/product/:slug",
        destination: "/tienda/:slug",
        permanent: true,
      },
      // WooCommerce /product-category/:slug → /colecciones/:slug
      {
        source: "/product-category/:slug",
        destination: "/colecciones/:slug",
        permanent: true,
      },
      // WooCommerce /mi-cuenta → /cuenta
      {
        source: "/mi-cuenta",
        destination: "/cuenta",
        permanent: true,
      },
      {
        source: "/mi-cuenta/:path*",
        destination: "/cuenta",
        permanent: true,
      },
      // WooCommerce /carrito y /finalizar-compra → /checkout
      {
        source: "/carrito",
        destination: "/tienda",
        permanent: true,
      },
      {
        source: "/finalizar-compra",
        destination: "/checkout",
        permanent: true,
      },
      {
        source: "/finalizar-compra/:path*",
        destination: "/checkout",
        permanent: true,
      },
      // WordPress /wp-content y /wp-admin → inicio
      {
        source: "/wp-content/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/wp-admin/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/wp-login.php",
        destination: "/",
        permanent: true,
      },
      // WordPress feed y xmlrpc
      {
        source: "/feed",
        destination: "/",
        permanent: true,
      },
      {
        source: "/feed/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/xmlrpc.php",
        destination: "/",
        permanent: true,
      },
      // Página de ejemplo de WordPress
      {
        source: "/sample-page",
        destination: "/",
        permanent: true,
      },
      // WooCommerce URLs con /tienda/ que llevan trailing slash (ya matchean en Next.js pero por si acaso)
      {
        source: "/tienda/:slug/",
        destination: "/tienda/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
