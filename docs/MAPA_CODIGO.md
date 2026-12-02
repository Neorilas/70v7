# MAPA DEL CÓDIGO — 70v7

> Última actualización: 2026-12-01 (revisión completa)
> Leer **antes** de buscar. Actualizar en el mismo commit que el cambio.

---

## Raíz del proyecto

| Fichero | Qué hace | Trampas / notas |
|---|---|---|
| `app/layout.tsx` | Root layout: carga fuentes (Cinzel, Crimson Pro, JetBrains Mono) con `display:"swap"`, metadatos globales con OG, Twitter Card, canonical, icons y manifest, `lang="es"`. Si SITE_URL NO contiene "70v7.es", pone `noindex` | Las fuentes usan `display:"swap"` para CLS. OG global con `locale:"es_ES"` y `siteName:"70v7"` |
| `app/sitemap.ts` | Sitemap dinámico: páginas estáticas + productos, colecciones y posts de blog activos de Prisma con `updatedAt` | Se sirve en `/sitemap.xml`. Excluye rutas privadas (auth, admin, cuenta, checkout). Blog posts con priority 0.6 |
| `app/robots.ts` | robots.txt dinámico: en producción permite rastreo con Disallow de `/admin/`, `/api/`, `/cuenta/`, `/checkout/`, auth. En staging devuelve `Disallow: /` | Declara sitemap en producción |
| `app/not-found.tsx` | Página 404 personalizada en español con links a inicio y tienda | `robots: noindex` |
| `app/error.tsx` | Página de error con botón reintentar (client component) | — |
| `app/global-error.tsx` | Error boundary global con estilos inline (sin depender de CSS) | — |
| `components/seo/JsonLd.tsx` | Componentes SEO: `JsonLd` (inyección genérica), `organizationJsonLd` (con `sameAs` dinámico desde env), `websiteJsonLd` (con SearchAction), `productJsonLd` (Product+Offer+shipping), `breadcrumbJsonLd`, `collectionJsonLd` (CollectionPage+ItemList), `blogArticleJsonLd` (Article con author/publisher/dates) | El `BASE` viene de `NEXT_PUBLIC_SITE_URL`. Las imágenes se resuelven a URL absoluta. `sameAs` lee `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_TIKTOK_URL`, `NEXT_PUBLIC_YOUTUBE_URL` y filtra vacíos |
| `components/analytics/GoogleAnalytics.tsx` | Client component: inyecta gtag.js con `next/script` (strategy `afterInteractive`). Si no hay `NEXT_PUBLIC_GA_MEASUREMENT_ID`, no renderiza nada | Se incluye en `app/layout.tsx` dentro del `<body>` |
| `public/manifest.json` | Web App Manifest: nombre, theme_color oliva, background_color marfil, icono logo.png | — |
| `app/globals.css` | Variables de color (`--color-gold`, `--color-bg`, etc.), `@theme inline` para Tailwind v4, `@plugin @tailwindcss/typography` para clase `prose`, animaciones (shimmer, float, fade-in-up), gradientes hero y colecciones, scrollbar custom | Tailwind v4 usa `@theme inline` en vez del `theme.extend` del config. Las clases `.hero-gradient` y `.collection-gradient-N` se usan cuando no hay imagen. `prose` se usa en `/blog/[slug]` para renderizar contenido HTML. **Paleta Marfil y oliva**: fondo claro `#F7F4EF`, acento oliva `#5C6B4F`, texto `#2A2A28`. Los nombres de variables (`gold`, `cream`) son legacy del tema oscuro anterior pero los valores son los de la paleta clara. `--color-crimson` es `#B84233` |
| `public/images/logo.png` | Logo oficial 70V7 (negro sobre fondo blanco). Se usa en Header y Footer con `next/image` | El logo es negro; en fondos oscuros necesitaría `filter: invert(1)` |
| `middleware.ts` | Protege `/admin` (requiere role=admin) y `/cuenta` (requiere sesión). Usa `getToken` de next-auth/jwt | Aviso de deprecación en Next.js 16 sobre middleware convention — funciona pero sale warning en build |
| `next.config.ts` | Standalone output + optimización de imágenes: AVIF/WebP, deviceSizes reducidos (640–1920), caché de imágenes 1 año + **redirecciones 301** de URLs antiguas WooCommerce a rutas Next.js | Las redirecciones cubren: `/shop/` → `/tienda`, `/categoria-producto/:slug` → `/colecciones/:slug`, `/product/:slug` → `/tienda/:slug`, `/mi-cuenta` → `/cuenta`, `/carrito` → `/tienda`, `/finalizar-compra` → `/checkout`, y limpian URLs de WordPress (`/wp-admin`, `/wp-content`, `/feed`, `/xmlrpc.php`). Todas son `permanent: true` (301) |
| `package.json` | Next.js 16.2.6, React 19, Prisma 5, Zod 4, Zustand 5, Stripe 22, Auth.js beta 31 | `db:tunnel` abre túnel SSH al PostgreSQL de Hetzner en puerto 55433 |
| `tsconfig.json` | TypeScript strict, paths `@/*` → `./*` |
| `vitest.config.ts` | Vitest 5 + happy-dom + v8 coverage. Umbrales: lines/functions/statements 90%, branches 85% |
| `eslint.config.mjs` | ESLint flat config para Next.js + TypeScript |
| `postcss.config.mjs` | PostCSS con Tailwind v4 |
| `prisma/schema.prisma` | 12 modelos + enum + PostgreSQL. PasswordResetToken y BlogPost añadidos post-CONTEXTO_PROYECTO. Product y BlogPost tienen `seoTitle` (VarChar 70) y `seoDescription` (VarChar 160) opcionales para metadatos SEO personalizados. BlogPost tiene `scheduledAt` (DateTime?) para programación de publicaciones | La BD pasó de MySQL a PostgreSQL. Los `@db.VarChar` y `@db.Text` siguen siendo válidos en PG. Los campos SEO caen a `shortDesc`/`excerpt` y luego a un genérico si están vacíos |

---

## Lib (lógica compartida)

| Fichero | Qué hace |
|---|---|
| `lib/db.ts` | Singleton de PrismaClient con cache en globalThis |
| `lib/auth.ts` | Auth.js v5 con Credentials provider. Admin = `ADMIN_EMAIL` env (password plano). Clientes = bcrypt. JWT con `role` e `id` |
| `lib/stripe.ts` | Cliente Stripe con placeholder key si no hay env |
| `lib/resend.ts` | Cliente Resend + `FROM_EMAIL` |
| `lib/cart.ts` | Zustand store (`useCart`). Persist en localStorage con key `70v7-cart`. Items: `CartItem[]`. Acciones: add/remove/update/clear/toggle |
| `lib/related-products.ts` | `getRelatedProducts(productId, collectionId)`: 4 productos de la misma colección (excluyendo actual), rellena con aleatorios si faltan |
| `lib/wishlist.ts` | Zustand store (`useWishlist`). Persist en localStorage con key `70v7-wishlist`. Items: `WishlistItem[]` (productId, slug, name, price, imageUrl). Acciones: add/remove/toggle/isInWishlist/clear |
| `lib/toast.ts` | Zustand store de toasts efímeros (sin persist). `addToast` genera id y programa auto-remove a 3s. Helper `showCartToast` para notificación de "añadido al carrito" |
| `lib/utils.ts` | `cn()` (clsx + twMerge), `formatPrice()` (Intl EUR), `generateOrderNumber()` (70V7-AAMM-RANDOM), `slugify()`, `sortSizes()` (ordena tallas: XS→S→M→L→XL→XXL→XXXL) |

---

## API Routes — Públicas

| Ruta | Método | Qué hace |
|---|---|---|
| `api/products/route.ts` | GET | Listado paginado. Params: `collection`, `featured`, `page`, `limit`, `search`. Devuelve imagen principal, stock total |
| `api/products/[slug]/route.ts` | GET | Detalle de producto con imágenes, variantes y colección. Filtra `active: true` |
| `api/collections/route.ts` | GET | Colecciones activas con `_count.products` |
| `api/cart/validate/route.ts` | POST | Valida stock de un array de `{variantId, quantity}`. Zod schema. Devuelve `{valid, items[]}` |
| `api/checkout/intent/route.ts` | POST | Crea PaymentIntent. Valida stock, CP (solo Península/Baleares, excluye Canarias 35/38), calcula envío con settings de BD. Crea Order pending + items |
| `api/webhooks/stripe/route.ts` | POST | Webhook `payment_intent.succeeded`. Verifica firma. En transacción: descuenta stock + marca paid. Envía email de confirmación |
| `api/feed/products/route.ts` | GET | Feed XML (RSS 2.0 + namespace `g:`) para Google Merchant Center. Productos activos con imagen. Campos: id, title, description, link, image, availability, price/sale_price, brand, condition, product_type, google_product_category, shipping, item_group_id. Cache 1h |
| `api/feed/products.json/route.ts` | GET | Versión JSON del feed de productos para debugging. Misma lógica que el XML. Reutiliza `getFeedProducts` y `getShippingSettings` del feed XML |

### Notas del feed de productos
- `comparePrice > price` → `comparePrice` se muestra como `g:price` y el `price` real como `g:sale_price` (convención Google)
- Envío: lee `shipping_price` y `free_shipping_threshold` de `StoreSetting`. Gratis si `price >= threshold`
- Las descripciones se limpian de HTML y se truncan a 5000 chars
- Las URLs de imagen relativas se resuelven contra `NEXT_PUBLIC_SITE_URL`

### Trampa importante en checkout/intent
El pedido se crea como `pending` ANTES del pago. Si el pago falla, queda un pedido huérfano. El webhook es el que marca `paid` y descuenta stock (correcto según spec).

---

## API Routes — Auth

| Ruta | Método | Qué hace |
|---|---|---|
| `api/auth/[...nextauth]/route.ts` | GET/POST | Handlers de Auth.js |
| `api/auth/register/route.ts` | POST | Registro: email único, bcrypt hash (12 rounds), Zod |
| `api/auth/forgot-password/route.ts` | POST | Genera token (crypto.randomBytes 32), guarda en `PasswordResetToken`, envía email con link `/recuperar/reset?token=` |
| `api/auth/reset-password/route.ts` | POST | Valida token + expiración (1h), actualiza password, borra token |

---

## API Routes — Admin (todas requieren `role === "admin"`)

| Ruta | Método | Qué hace |
|---|---|---|
| `api/admin/products/route.ts` | GET | Listado paginado con búsqueda y filtro por colección |
| | POST | Crear producto con variantes e imágenes (nested create). Revalida `/tienda` y `/` |
| `api/admin/products/[id]/route.ts` | GET | Detalle completo |
| | PUT | Update en transacción: datos base + sync variantes (upsert/delete) + sync imágenes. Revalida paths |
| | DELETE | Borra producto (cascade a variantes e imágenes por schema). Revalida paths |
| `api/admin/orders/route.ts` | GET | Listado con filtro por status y búsqueda (orderNumber, email, nombre) |
| `api/admin/orders/[id]/route.ts` | GET | Detalle con items, producto, variante, cliente |
| | PATCH | Actualiza estado/tracking/notas. Si status=`shipped`: pone `shippedAt` + envía email OrderShipped |
| `api/admin/collections/route.ts` | GET/POST | CRUD colecciones con `_count.products` |
| `api/admin/collections/[id]/route.ts` | PUT/DELETE | Editar/borrar. DELETE protege si hay productos asociados |
| `api/admin/heroes/route.ts` | GET/POST | Listado/crear. PUT para reordenar (batch de ids) |
| `api/admin/heroes/[id]/route.ts` | PUT/DELETE | Editar/borrar hero |
| `api/admin/settings/route.ts` | GET/PUT | Lee/escribe settings como clave-valor. PUT hace upsert transaccional |
| `api/admin/blog/route.ts` | GET | Listado paginado de posts con búsqueda (título y tags, case insensitive) |
| | POST | Crear post (Zod validation, soporta `scheduledAt`). Revalida `/blog` |
| `api/admin/blog/[id]/route.ts` | GET | Detalle de post |
| | PUT | Editar post (soporta `scheduledAt`). Revalida `/blog` y `/blog/[slug]` |
| | DELETE | Borrar post. Revalida paths |
| `api/admin/blog/tags/route.ts` | GET | Devuelve array de tags únicos de todos los posts (para autocompletado en el editor) |
| `api/admin/upload/route.ts` | POST | Subida de imágenes (FormData). Valida tipo (jpeg/png/webp/avif) y tamaño (10MB). Acepta `file` (singular, blog → guarda en `/public/images/blog/`, devuelve `{url}`) o `files` (plural, productos → guarda en `/public/images/productos/{slug}/`, devuelve `{urls}`) |

---

## API Routes — Cuenta (requieren `role === "customer"`)

| Ruta | Método | Qué hace |
|---|---|---|
| `api/account/orders/route.ts` | GET | Pedidos del cliente. Con `?id=` devuelve detalle, sin él listado paginado |
| `api/account/profile/route.ts` | GET | Datos del cliente + direcciones |
| | PUT | Actualiza nombre/teléfono, cambio contraseña (requiere actual), sync direcciones (upsert/delete) |

---

## Páginas — Tienda (`app/(store)/`)

| Página | Fichero | Componentes clave | Server/Client |
|---|---|---|---|
| Home | `page.tsx` | HeroSlider, ProductCard, sección valores de marca, **JSON-LD Organization + WebSite (con SearchAction)** | Server (fetch directo Prisma). Destacados: 4 productos al azar de la colección 70v7 (`collection.slug = "70v7"`, se barajan en JS). Hero fallback con gradiente y CTA si no hay heroes en BD. Colecciones usan `collection-gradient-N` si no tienen imageUrl |
| Tienda (catálogo) | `tienda/page.tsx` + `tienda/TiendaSearch.tsx` | ProductCard + **barra de búsqueda** (SearchInput en Suspense) + filtros colección + paginación + resultados vacíos mejorados con mensaje y CTA. **generateMetadata dinámico**: canonical `/tienda`, `noindex` en URLs con filtros (`?collection=`, `?search=`) | Server (page) + Client (TiendaSearch) |
| Producto | `tienda/[slug]/page.tsx` + `ProductDetail.tsx` | ProductGallery, VariantSelector, SizeGuide, Button, Badge, **ProductCard (relacionados)**. **JSON-LD Product+Offer+BreadcrumbList**, breadcrumbs visibles, OG completo con imagen, Twitter Card summary_large_image. Metadatos usan `seoTitle`/`seoDescription` → `shortDesc` → genérico. Descripción larga en `<article>` con párrafos `<p>`. Sección "También te puede gustar": 4 productos de la misma colección, rellena con aleatorios si faltan (vía `lib/related-products.ts`) | Server (data) + Client (interacción) |
| Colecciones listado | `colecciones/page.tsx` | Cards con imagen y conteo | Server |
| Colección detalle | `colecciones/[slug]/page.tsx` | CollectionBanner, ProductCard. **JSON-LD CollectionPage+ItemList+BreadcrumbList**, OG con canonical | Server |
| Blog listado | `blog/page.tsx` | Cards con imagen, título, excerpt, fecha, tags. Paginado (9 por página). `generateMetadata` con canonical `/blog`. Filtra posts publicados O con `scheduledAt <= now` | Server |
| Blog artículo | `blog/[slug]/page.tsx` | Contenido HTML con `prose` (typography plugin). JSON-LD Article + BreadcrumbList. OG con imagen del post. `generateMetadata` dinámico con `seoTitle`/`seoDescription` → `excerpt` → genérico. Acepta posts publicados O con `scheduledAt <= now` | Server |
| Favoritos | `favoritos/page.tsx` | ProductCardWishlist (con botón quitar). Lista de favoritos desde localStorage. Estado vacío con CTA a tienda | Client |
| Checkout | `checkout/page.tsx` | CheckoutForm (2 pasos: envío + Stripe Elements) | Client |
| Confirmación | `checkout/confirmacion/page.tsx` | — | Pendiente de verificar contenido |
| Tallajes | `tallajes/page.tsx` | Tabla estática de tallas | Pendiente de verificar contenido |
| Sobre nosotros | `sobre-nosotros/page.tsx` | Historia de la marca, misión, origen del nombre 70v7. `generateMetadata` con canonical | Server |
| Envíos | `envios/page.tsx` | Zonas, coste (lee `shipping_price`/`free_shipping_threshold` de BD), plazos | Server (lee StoreSetting) |
| Devoluciones | `devoluciones/page.tsx` | Derecho desistimiento 14 días, proceso paso a paso, productos defectuosos | Server |
| Contacto | `contacto/page.tsx` + `ContactForm.tsx` | Formulario (mailto), WhatsApp (lee `whatsapp_number` de BD), email. **JSON-LD Organization+ContactPoint** | Server (page) + Client (ContactForm) |
| Preguntas frecuentes | `preguntas-frecuentes/page.tsx` | 13 FAQs en `<details>`. **JSON-LD FAQPage** para rich snippets | Server |
| Aviso legal | `aviso-legal/page.tsx` | LSSI, datos responsable. `noindex, follow` | Server |
| Privacidad | `privacidad/page.tsx` | Política RGPD/LOPDGDD. `noindex, follow` | Server |
| Cookies | `cookies/page.tsx` | Política de cookies con tabla detallada. `noindex, follow` | Server |

### Layout tienda (`(store)/layout.tsx`)
Header + CartDrawer + ToastContainer + main + Footer + CookieBanner + EmailCapture

---

## Páginas — Auth (`app/(auth)/`)

| Página | Fichero | Notas |
|---|---|---|
| Login | `login/page.tsx` | Suspense boundary, `signIn("credentials")`, tras login obtiene sesión con `getSession()` y si `role=admin` redirige a `/admin`, si no a `callbackUrl` (default `/cuenta`). `callbackUrl` validado contra open redirect. Validación cliente: email obligatorio/formato, contraseña obligatoria/min 6 chars. Error general "Email o contraseña incorrectos" tras fallo de auth |
| Registro | `registro/page.tsx` | Formulario → POST `/api/auth/register` → redirect login |
| Recuperar password | `recuperar/page.tsx` | Formulario email → POST `/api/auth/forgot-password` |
| Reset password | `recuperar/reset/page.tsx` | Token de URL → POST `/api/auth/reset-password` |

### Layout auth (`(auth)/layout.tsx`)
Contenedor centrado, logo 70V7

---

## Páginas — Cuenta (`app/(cuenta)/`)

| Página | Fichero |
|---|---|
| Mis pedidos | `cuenta/page.tsx` |
| Detalle pedido | `cuenta/pedidos/[id]/page.tsx` |
| Mi perfil | `cuenta/perfil/page.tsx` |

### Layout cuenta (`(cuenta)/layout.tsx`)
AccountNav lateral + contenido

---

## Páginas — Admin (`app/admin/`)

| Página | Fichero | Notas |
|---|---|---|
| Dashboard | `page.tsx` | Métricas: pedidos hoy, ingresos semana, productos activos, stock bajo. Tabla últimos 10 pedidos |
| Pedidos listado | `pedidos/page.tsx` | Filtros status/búsqueda |
| Pedido detalle | `pedidos/[id]/page.tsx` | Cambio estado + tracking |
| Productos listado | `productos/page.tsx` | Búsqueda, paginación, toggle activo, eliminar producto desde listado |
| Producto nuevo | `productos/nuevo/page.tsx` | Usa ProductForm |
| Producto editar | `productos/[id]/page.tsx` | Usa ProductForm con productId |
| Colecciones | `colecciones/page.tsx` | CRUD completo: crear con nombre, slug, descripción, imagen (upload) y activa; listado con imagen; eliminar |
| Colección editar | `colecciones/[id]/page.tsx` | Formulario completo con upload de imagen y botón eliminar |
| Heroes | `heroes/page.tsx` | Reordenado drag&drop |
| Blog listado | `blog/page.tsx` | Dashboard de contenidos: estadísticas (total, publicados, programados, borradores), próximos posts programados, listado con badges de tags y estados con colores (publicado/programado/borrador), vista de calendario mensual |
| Blog nuevo | `blog/nuevo/page.tsx` | Formulario: título, slug (auto), extracto, editor Markdown con preview (split view), selector de tags con autocompletado, imagen portada (upload), programación (borrador/publicar ahora/programar), SEO con contadores |
| Blog editar | `blog/[id]/page.tsx` | Editar post existente con el mismo formulario mejorado |
| Ajustes | `ajustes/page.tsx` | Envío, umbral gratis, WhatsApp |

### Layout admin (`admin/layout.tsx`)
Verifica `role === "admin"` server-side. Sidebar fija a la izquierda (pl-60)

---

## Componentes — Tienda (`components/store/`)

| Componente | Qué hace |
|---|---|
| `Header.tsx` | Barra "envío gratis 60€", nav desktop/mobile hamburger (Tienda, Colecciones, Tallajes, Blog), logo centrado, iconos búsqueda (lupa expandible), cuenta, favoritos (corazón con badge) y carrito con badge |
| `SearchInput.tsx` | Input de búsqueda reutilizable (client component). Navega a `/tienda?search=término`. Usa `useSearchParams` para reflejar búsqueda activa. Icono lupa, botón limpiar |
| `Footer.tsx` | 4 columnas: marca, links tienda (incluye Blog), info (sobre nosotros, envíos, devoluciones, FAQ, contacto, cuenta), legal (aviso legal, privacidad, cookies). Copyright + "Mateo 18:22" |
| `CookieBanner.tsx` | Banner fijo inferior de consentimiento de cookies. Guarda preferencia en localStorage (`70v7-cookie-consent`). Se muestra solo la primera visita |
| `HeroSlider.tsx` | Slider automático (6s), flechas, dots, imagen de fondo con gradient. Fallback `.hero-gradient` + círculos decorativos dorados si no hay imageUrl. CTA "Explorar tienda" cuando no hay ctaUrl |
| `ProductCard.tsx` | Imagen cuadrada, badges (Agotado/Oferta), hover: zoom 110%, borde dorado, overlay gradiente, **botón quick-add al carrito** (hover/tap: una variante → añade directo; varias tallas → mini-selector inline), **botón corazón wishlist** (esquina superior derecha, visible en mobile, hover en desktop). Requiere `productId` y `variants` opcionales |
| `ProductGallery.tsx` | Imagen principal + thumbnails + modal zoom fullscreen |
| `VariantSelector.tsx` | Botones talla + círculos color. Cruza size×color para encontrar variante. Tallas ordenadas con `sortSizes()` |
| `CollectionBanner.tsx` | Hero banner con imagen, gradiente y título |
| `CartDrawer.tsx` | Slide-over (fullscreen en mobile, 420px en desktop). Barra progreso envío gratis, items con +/−, subtotal, CTA checkout |
| `CheckoutForm.tsx` | Paso 1: datos envío → valida stock → crea PaymentIntent. Paso 2: Stripe Elements. Resumen lateral sticky |
| `SizeGuide.tsx` | Modal con tabla tallas S-2XL (pecho, largo, hombro) |
| `EmailCapture.tsx` | Pop-up de captación de email: 10% descuento primer pedido. Aparece 5s tras primera visita. Dismiss persistente en `localStorage` (`70v7-email-popup-dismissed`). Emails guardados en `70v7-captured-emails`. Responsive: modal centrado desktop, bottom sheet mobile. Paleta marfil/oliva |
| `BlogImage.tsx` | Client component: wrapper de `next/image` con `onError` fallback. Si la imagen falla (404/400), muestra placeholder "70v7" dorado sobre fondo claro. Usado en `/blog` y `/blog/[slug]` |
| `AccountNav.tsx` | Nav lateral cuenta: "Mis pedidos", "Mi perfil", "Cerrar sesión" |

---

## Componentes — Admin (`components/admin/`)

| Componente | Qué hace |
|---|---|
| `Sidebar.tsx` | Sidebar fija con links: Dashboard, Pedidos, Productos, Colecciones, Blog, Heroes, Ajustes |
| `ProductForm.tsx` | Formulario completo de producto (datos + SEO + variantes + imágenes). Sección SEO colapsable con `seoTitle` (máx 70 chars) y `seoDescription` (máx 160 chars) con contadores |
| `VariantEditor.tsx` | Tabla editable de variantes con generación rápida de tallas predefinidas. Adulto: XS, S, M, L, XL, XXL, XXXL. Infantil: 2, 4, 6, 8, 10, 12, 14. Botones de talla individual y "Generar tallas" (todas de golpe con color y stock por defecto) |
| `BlogPostForm.tsx` | Formulario completo de post: editor Markdown con preview (MarkdownEditor), selector de tags con autocompletado (TagSelector), programación de publicaciones (borrador/publicar/programar con date picker), SEO colapsable con contadores, imagen portada con upload |
| `MarkdownEditor.tsx` | Editor Markdown con toolbar (negrita, cursiva, H2/H3, listas, links, imágenes, citas, código), tres modos (editar, split, preview). Convierte Markdown a HTML con `markdownToHtml()`. Escapa HTML para prevenir XSS |
| `TagSelector.tsx` | Selector de tags con autocompletado de tags existentes (fetch a `/api/admin/blog/tags`). Tags como badges de colores (hash-based). Input con Enter/coma para añadir, Backspace para borrar. `getTagColor()` exportado para uso en listado |
| `ImageUploader.tsx` | Drag&drop de imágenes, reordenable, preview |

---

## Componentes — UI (`components/ui/`)

| Componente | Qué hace |
|---|---|
| `Button.tsx` | Botón con variantes (primary/outline/ghost), tamaños, loading spinner |
| `Input.tsx` | Input con label, error state |
| `Modal.tsx` | Modal overlay con animación |
| `Badge.tsx` | Badge: variants "new", "sale", "soldout" |
| `Toast.tsx` | Sistema de toasts: `ToastItem` (slide-in + fade, auto-dismiss 3s, variantes success/error/info con miniatura) y `ToastContainer` (fijo arriba derecha, z-60, centrado en mobile) |
| `Skeleton.tsx` | Loading skeleton animado |

---

## Emails (`emails/`)

Paleta marfil/oliva: fondo `#F7F4EF`, acento `#5C6B4F`, texto `#2A2A28`. Consistente con la web.

| Plantilla | Cuándo se envía |
|---|---|
| `OrderConfirmation.tsx` | Webhook Stripe tras pago exitoso (`paid`) |
| `OrderProcessing.tsx` | Admin marca pedido como "processing" |
| `OrderShipped.tsx` | Admin marca pedido como "shipped" |
| `PasswordReset.tsx` | POST `/api/auth/forgot-password` |

---

## Scripts (`scripts/`)

| Script | Qué hace |
|---|---|
| `download-woo-images.js` | Descarga imágenes del WooCommerce actual |
| `migrate-woo-data.js` | Migra CSV de WooCommerce a PostgreSQL. **Bug conocido**: `buildImageIndex()` usa Map plano `filename→path` que sobreescribe cuando varios productos comparten nombre de archivo |
| `fix-images-collections.js` | Corrige en BD: thumbnails de colecciones Día de la Madre y Camisetas, y asigna colección a Exclusiva Altar de Acero. Ejecutar una sola vez |
| `seed-blog-posts.ts` | Siembra 8 posts de blog con contenido real (fe, cultura pop, guías, marca). Posts publicados con fechas escalonadas cada 4 días hacia atrás. Ejecutar con `npx tsx scripts/seed-blog-posts.ts`. Idempotente: salta posts con slug existente |
| `seed-heroes-collections.js` | Siembra heroes y colecciones iniciales en BD |
| `test-emails.ts` | Envía emails de prueba para verificar plantillas con Resend |

---

## Tests (`tests/`)

| Fichero | Qué cubre |
|---|---|
| `setup.ts` | Mocks globales: Prisma (todos los modelos), Auth.js, Stripe, Resend, react-email, next/cache, bcryptjs |
| `helpers/request.ts` | `createRequest(url, opts?)` → NextRequest para tests de API routes |
| `lib-utils.test.ts` | `cn`, `formatPrice`, `generateOrderNumber`, `slugify` (16 tests) |
| `lib-cart.test.ts` | Zustand cart store: add/remove/update/clear/toggle/totals (15 tests) |
| `lib-wishlist.test.ts` | Zustand wishlist store: add/remove/toggle/isInWishlist/clear/totalItems (12 tests) |
| `lib-toast.test.ts` | Toast store: add/remove, auto-remove 3s, múltiples timers, showCartToast helper (9 tests) |
| `api-products.test.ts` | GET /api/products (paginación, filtros), GET /api/products/[slug] (7 tests) |
| `api-collections.test.ts` | GET /api/collections (1 test) |
| `api-cart-validate.test.ts` | POST /api/cart/validate: stock, inactivo, agotado, inválido (6 tests) |
| `api-checkout-intent.test.ts` | POST /api/checkout/intent: PaymentIntent, envío, CP Canarias, stock (8 tests) |
| `api-webhooks-stripe.test.ts` | POST /api/webhooks/stripe: pago, email, firma, duplicado (5 tests) |
| `api-admin-products.test.ts` | CRUD admin productos: list, create, detail, update con variantes, delete (12 tests) |
| `api-admin-orders.test.ts` | Admin pedidos: list, detail, patch status, email processing, email shipped (10 tests) |
| `api-admin-misc.test.ts` | Heroes CRUD+reorder, collections CRUD+protección, settings, upload (21 tests) |
| `api-admin-blog.test.ts` | Blog admin CRUD: list, search, create, create con SEO, scheduledAt en create/update, endpoint de tags, validación, detail, update, delete, auth (25 tests) |
| `markdown-editor.test.ts` | markdownToHtml: encabezados, negrita, cursiva, código, enlaces, imágenes, párrafos, citas, listas, escape XSS (10 tests) |
| `api-auth.test.ts` | Register, forgot-password, reset-password (10 tests) |
| `api-account.test.ts` | Account orders list/detail, profile GET/PUT, cambio contraseña, direcciones (12 tests) |
| `pages-info-legal.test.ts` | Exports y metadata de 8 páginas info/legales + CookieBanner + ContactForm (10 tests) |
| `search-input.test.ts` | Exports de SearchInput y TiendaSearch (2 tests) |
| `lib-related-products.test.ts` | `getRelatedProducts`: misma colección, relleno aleatorio, sin colección, vacío (4 tests) |
| `middleware.test.ts` | Middleware auth: admin, customer, redirect, matcher (6 tests) |
| `google-analytics.test.ts` | GoogleAnalytics: export, null sin env, elementos con env (3 tests) |
| `login-redirect.test.ts` | Login: redirección admin vs customer, callbackUrl, validación open redirect (tests) |
| `api-feed-products.test.ts` | Feed de productos XML/JSON: formato, campos, cache, productos inactivos (tests) |
| `email-capture.test.ts` | EmailCapture: export, localStorage emails, dismiss persistente (4 tests) |

**Config**: `vitest.config.ts` — Vitest 5 + happy-dom + v8 coverage. Umbrales: lines 90%, functions 90%, branches 85%, statements 90%. Los archivos de config puro (db.ts, stripe.ts, resend.ts, auth.ts) están excluidos de cobertura por ser wrappers mockeados.

---

## Types (`types/`)

| Fichero | Qué hace |
|---|---|
| `next-auth.d.ts` | Extiende tipos de Auth.js: añade `role` e `id` a `Session.user`, `JWT` y `User` |

---

## Infra y deploy

| Fichero | Qué hace |
|---|---|
| `Dockerfile` | Build multi-stage (node:22-slim, standalone output) para contenedor Docker |
| `docker-compose.yml` | Contenedor `70v7-app` con `mem_limit: 512m`, healthcheck, redes `proxy-net` (Caddy) + `maraya_default` (PostgreSQL) |
| `.dockerignore` | Excluye node_modules, .next, .env, scripts/, tests/, *.md |
| `deploy.sh` | Deploy en Hetzner: git pull, docker build, recrear contenedor, limpiar caché, esperar healthcheck |
| `PLAN_DEPLOY_STAGING.md` | Plan de migración: sslip.io temporal → cutover a 70v7.es |

> PM2 y Nginx eliminados: el servidor usa Docker + Caddy compartido (§2.3 de INFRAESTRUCTURA.md).
> El Caddy compartido está en `/root/caddy/Caddyfile` y gestiona HTTPS automáticamente.

---

## Estado de las fases

| Fase | Descripción | Estado |
|---|---|---|
| 1 | Setup y BD | ✅ Completada |
| 2 | API Routes | ✅ Completada |
| 3 | Frontend Tienda | ✅ Completada |
| 4 | Auth y Cuenta | ✅ Completada |
| 5 | Panel Admin | ✅ Completada |
| 6 | Emails | ✅ Completada |
| 7 | Migración datos | ✅ Completada |
| 8 | Deploy y Cutover | ⏳ En progreso |

### Lo que falta

1. **Deploy temporal activo** — `https://70v7.91-107-235-70.sslip.io` funcionando. Faltan claves Stripe/Resend para checkout
2. **Cutover** — Pasar a `70v7.es` (DNS + Stripe live + webhook prod)
3. **Verificación visual** — Verificado en local: home, tienda, login con validación de errores
