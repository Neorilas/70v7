# 70v7.es — Contexto del Proyecto para Claude Code

> Ropa católica con toque friki. Migración completa desde WordPress/WooCommerce a stack propio.
> Referencia visual: https://70v7.es (sitio actual, NO copiar el diseño, solo la estructura de datos)

---

## 1. Visión del Producto

**70v7** ("Hasta 70 veces 7" — Mateo 18:22) es una marca de ropa con mensaje católico y estética friki/pop.
Vende camisetas con diseños que mezclan iconografía cristiana con referencias a manga, Dragon Ball, etc.

**Tono de marca:**
- ⚔️ Oscuro, medieval-moderno. No kitsch, no infantil.
- ✝️ Fe auténtica, no decorativa. Los textos bíblicos son reales.
- 🐉 Lo friki como vehículo del mensaje, no como broma.
- Paleta: negro profundo `#0A0A0A`, dorado `#C9A84C`, blanco roto `#F5F0E8`, rojo sangre `#8B1A1A` como acento.

---

## 2. Stack Técnico

| Capa | Tecnología | Notas |
|---|---|---|
| Framework | **Next.js 15** (App Router) | Full-stack, frontend + API en un solo repo |
| Base de datos | **MySQL** en Hetzner | Mismo servidor MySQL ya existente, nueva DB `70v7_db` |
| ORM | **Prisma** | Con adaptador MySQL2 |
| Autenticación | **Auth.js v5** (next-auth) | Clientes + Admin. JWT + sessions en BD |
| Pagos | **Stripe** | Elements embebidos (no redirect) + Webhooks |
| Email | **Resend** + **react-email** | Confirmaciones, envío, recuperación de contraseña |
| Estilos | **Tailwind CSS v4** | Sin UI kit externo, todo custom |
| Imágenes | Carpeta `/public/images` en Hetzner | Servidas por Next.js directamente |
| Despliegue | **PM2** + **Nginx** en Hetzner | Puerto 3000 → proxy 80/443, SSL Let's Encrypt |
| Tipografías | Google Fonts: **Cinzel** (títulos) + **Inter** (cuerpo) | Cargadas en `layout.tsx` |

### Variables de entorno (`.env.local`)
```env
DATABASE_URL="mysql://user:password@localhost:3306/70v7_db"
NEXTAUTH_SECRET="[generar con: openssl rand -base64 32]"
NEXTAUTH_URL="https://70v7.es"

NEXT_PUBLIC_STRIPE_PUBLIC_KEY="pk_live_..."
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

RESEND_API_KEY="re_..."
FROM_EMAIL="pedidos@70v7.es"

ADMIN_EMAIL="admin@70v7.es"
ADMIN_PASSWORD="[contraseña segura para admin]"
NEXT_PUBLIC_SITE_URL="https://70v7.es"
```

---

## 3. Estructura de Carpetas del Proyecto

```
70v7/
├── app/
│   ├── (store)/                  # Grupo rutas tienda (layout público)
│   │   ├── layout.tsx            # Header + Footer tienda
│   │   ├── page.tsx              # Home
│   │   ├── tienda/
│   │   │   ├── page.tsx          # Catálogo completo con filtros
│   │   │   └── [slug]/
│   │   │       └── page.tsx      # Página de producto
│   │   ├── colecciones/
│   │   │   └── [slug]/
│   │   │       └── page.tsx      # Vista de colección
│   │   ├── tallajes/
│   │   │   └── page.tsx          # Guía de tallas (estática)
│   │   ├── carrito/
│   │   │   └── page.tsx          # Página de carrito
│   │   └── checkout/
│   │       ├── page.tsx          # Checkout con Stripe Elements
│   │       └── confirmacion/
│   │           └── page.tsx      # Pedido confirmado
│   ├── (cuenta)/                 # Grupo rutas cliente autenticado
│   │   ├── layout.tsx
│   │   ├── cuenta/
│   │   │   └── page.tsx          # Dashboard cliente (pedidos, datos)
│   │   └── cuenta/pedidos/
│   │       └── [id]/
│   │           └── page.tsx      # Detalle de pedido
│   ├── (auth)/                   # Login / Registro
│   │   ├── login/page.tsx
│   │   └── registro/page.tsx
│   ├── admin/                    # Panel de administración
│   │   ├── layout.tsx            # Layout admin (sidebar, auth check)
│   │   ├── page.tsx              # Dashboard: ventas, pedidos recientes
│   │   ├── pedidos/
│   │   │   ├── page.tsx          # Lista de pedidos con filtros
│   │   │   └── [id]/page.tsx     # Detalle pedido + cambiar estado + tracking
│   │   ├── productos/
│   │   │   ├── page.tsx          # Lista productos
│   │   │   ├── nuevo/page.tsx    # Crear producto
│   │   │   └── [id]/page.tsx     # Editar producto + variantes + imágenes
│   │   ├── colecciones/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── heroes/
│   │   │   └── page.tsx          # Gestionar heroes de la home (drag & drop)
│   │   └── ajustes/
│   │       └── page.tsx          # Precio envío, umbral envío gratis, WhatsApp, etc.
│   └── api/
│       ├── products/route.ts
│       ├── products/[slug]/route.ts
│       ├── collections/route.ts
│       ├── cart/validate/route.ts   # Validar stock antes de checkout
│       ├── checkout/intent/route.ts # Crear Stripe PaymentIntent
│       ├── webhooks/stripe/route.ts # Webhook Stripe → crear pedido
│       ├── auth/[...nextauth]/route.ts
│       ├── admin/
│       │   ├── products/route.ts
│       │   ├── orders/route.ts
│       │   ├── heroes/route.ts
│       │   └── settings/route.ts
│       └── account/
│           ├── orders/route.ts
│           └── profile/route.ts
├── components/
│   ├── store/
│   │   ├── Header.tsx            # Nav con carrito, cuenta, búsqueda
│   │   ├── Footer.tsx
│   │   ├── HeroSlider.tsx        # Slider de heroes del home
│   │   ├── ProductCard.tsx       # Card con hover, badge, talla rápida
│   │   ├── ProductGallery.tsx    # Galería con zoom
│   │   ├── VariantSelector.tsx   # Selector talla + color con stock
│   │   ├── CartDrawer.tsx        # Carrito lateral (slide-over)
│   │   ├── CheckoutForm.tsx      # Dirección + Stripe Elements
│   │   ├── CollectionBanner.tsx  # Banner hero de colección
│   │   └── SizeGuide.tsx        # Tabla de tallas modal
│   ├── admin/
│   │   ├── Sidebar.tsx
│   │   ├── OrdersTable.tsx
│   │   ├── ProductForm.tsx
│   │   ├── VariantEditor.tsx
│   │   ├── ImageUploader.tsx
│   │   ├── HeroManager.tsx       # Lista de heroes con reordenado
│   │   └── SettingsForm.tsx
│   └── ui/                       # Componentes base (Button, Input, Modal, etc.)
├── lib/
│   ├── db.ts                     # Cliente Prisma singleton
│   ├── stripe.ts                 # Cliente Stripe
│   ├── resend.ts                 # Cliente Resend
│   ├── auth.ts                   # Configuración Auth.js
│   ├── cart.ts                   # Lógica carrito (Zustand store)
│   └── utils.ts                  # Formatters, helpers
├── emails/                       # Plantillas react-email
│   ├── OrderConfirmation.tsx
│   ├── OrderShipped.tsx
│   └── PasswordReset.tsx
├── prisma/
│   └── schema.prisma
├── public/
│   └── images/
│       ├── productos/            # Imágenes migradas de WooCommerce
│       ├── colecciones/
│       └── logo/
├── scripts/
│   ├── download-woo-images.js    # Descarga imágenes del sitio actual
│   └── migrate-woo-data.js       # Migra CSV WooCommerce → nueva BD
└── middleware.ts                 # Proteger rutas /admin y /cuenta
```

---

## 4. Schema Prisma (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model Collection {
  id          Int       @id @default(autoincrement())
  slug        String    @unique @db.VarChar(100)
  name        String    @db.VarChar(200)
  description String?   @db.Text
  imageUrl    String?   @db.VarChar(500)
  active      Boolean   @default(true)
  sortOrder   Int       @default(0)
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@map("collections")
}

model Product {
  id            Int              @id @default(autoincrement())
  slug          String           @unique @db.VarChar(200)
  name          String           @db.VarChar(300)
  description   String?          @db.Text
  shortDesc     String?          @db.Text
  price         Decimal          @db.Decimal(10, 2)
  comparePrice  Decimal?         @db.Decimal(10, 2)
  sku           String?          @db.VarChar(100)
  collectionId  Int?
  collection    Collection?      @relation(fields: [collectionId], references: [id])
  isFeatured    Boolean          @default(false)
  active        Boolean          @default(true)
  sortOrder     Int              @default(0)
  images        ProductImage[]
  variants      ProductVariant[]
  orderItems    OrderItem[]
  createdAt     DateTime         @default(now())
  updatedAt     DateTime         @updatedAt

  @@map("products")
}

model ProductImage {
  id        Int      @id @default(autoincrement())
  productId Int
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  url       String   @db.VarChar(500)
  altText   String?  @db.VarChar(300)
  position  Int      @default(0)
  isMain    Boolean  @default(false)
  createdAt DateTime @default(now())

  @@map("product_images")
}

model ProductVariant {
  id        Int         @id @default(autoincrement())
  productId Int
  product   Product     @relation(fields: [productId], references: [id], onDelete: Cascade)
  size      String?     @db.VarChar(20)
  color     String?     @db.VarChar(50)
  colorHex  String?     @db.VarChar(7)
  sku       String?     @db.VarChar(100)
  stock     Int         @default(0)
  active    Boolean     @default(true)
  orderItems OrderItem[]
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt

  @@unique([productId, size, color])
  @@map("product_variants")
}

model Customer {
  id            Int                @id @default(autoincrement())
  email         String             @unique @db.VarChar(300)
  name          String?            @db.VarChar(200)
  phone         String?            @db.VarChar(30)
  passwordHash  String             @db.VarChar(255)
  emailVerified Boolean            @default(false)
  addresses     CustomerAddress[]
  orders        Order[]
  createdAt     DateTime           @default(now())
  updatedAt     DateTime           @updatedAt

  @@map("customers")
}

model CustomerAddress {
  id           Int      @id @default(autoincrement())
  customerId   Int
  customer     Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  label        String   @default("Principal") @db.VarChar(50)
  name         String   @db.VarChar(200)
  addressLine1 String   @db.VarChar(300)
  addressLine2 String?  @db.VarChar(300)
  city         String   @db.VarChar(100)
  province     String?  @db.VarChar(100)
  postalCode   String   @db.VarChar(20)
  country      String   @default("ES") @db.VarChar(5)
  phone        String?  @db.VarChar(30)
  isDefault    Boolean  @default(false)

  @@map("customer_addresses")
}

model Order {
  id                   Int         @id @default(autoincrement())
  orderNumber          String      @unique @db.VarChar(50)
  customerId           Int?
  customer             Customer?   @relation(fields: [customerId], references: [id])
  guestEmail           String?     @db.VarChar(300)
  status               OrderStatus @default(pending)
  stripePaymentIntent  String?     @db.VarChar(200)
  stripeChargeId       String?     @db.VarChar(200)
  subtotal             Decimal     @db.Decimal(10, 2)
  shippingCost         Decimal     @default(0) @db.Decimal(10, 2)
  discountAmount       Decimal     @default(0) @db.Decimal(10, 2)
  total                Decimal     @db.Decimal(10, 2)
  shippingName         String      @db.VarChar(200)
  shippingAddress1     String      @db.VarChar(300)
  shippingAddress2     String?     @db.VarChar(300)
  shippingCity         String      @db.VarChar(100)
  shippingProvince     String?     @db.VarChar(100)
  shippingPostalCode   String      @db.VarChar(20)
  shippingCountry      String      @default("ES") @db.VarChar(5)
  shippingPhone        String?     @db.VarChar(30)
  trackingNumber       String?     @db.VarChar(200)
  trackingUrl          String?     @db.VarChar(500)
  notes                String?     @db.Text
  items                OrderItem[]
  shippedAt            DateTime?
  deliveredAt          DateTime?
  createdAt            DateTime    @default(now())
  updatedAt            DateTime    @updatedAt

  @@map("orders")
}

enum OrderStatus {
  pending
  paid
  processing
  shipped
  delivered
  cancelled
  refunded
}

model OrderItem {
  id          Int             @id @default(autoincrement())
  orderId     Int
  order       Order           @relation(fields: [orderId], references: [id], onDelete: Cascade)
  variantId   Int?
  variant     ProductVariant? @relation(fields: [variantId], references: [id])
  productId   Int?
  product     Product?        @relation(fields: [productId], references: [id])
  productName String          @db.VarChar(300)
  size        String?         @db.VarChar(20)
  color       String?         @db.VarChar(50)
  unitPrice   Decimal         @db.Decimal(10, 2)
  quantity    Int
  lineTotal   Decimal         @db.Decimal(10, 2)

  @@map("order_items")
}

model Hero {
  id        Int      @id @default(autoincrement())
  title     String?  @db.VarChar(300)
  subtitle  String?  @db.VarChar(500)
  ctaText   String?  @db.VarChar(100)
  ctaUrl    String?  @db.VarChar(300)
  imageUrl  String?  @db.VarChar(500)
  bgColor   String?  @db.VarChar(7)
  active    Boolean  @default(true)
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())

  @@map("heroes")
}

model StoreSetting {
  keyName   String   @id @db.VarChar(100)
  value     String?  @db.Text
  updatedAt DateTime @updatedAt

  @@map("store_settings")
}
```

---

## 5. Lógica de Negocio Clave

### Carrito (Zustand, cliente)
```typescript
// lib/cart.ts
// Estado en localStorage. Al ir a checkout, se valida stock contra API.
interface CartItem {
  variantId: number
  productId: number
  productName: string
  productSlug: string
  imageUrl: string
  size: string | null
  color: string | null
  price: number
  quantity: number
}
```

### Envío
```typescript
// Lógica en checkout/intent/route.ts y CartDrawer.tsx
const FREE_SHIPPING_THRESHOLD = parseFloat(settings.free_shipping_threshold) // ej: 60.00
const SHIPPING_PRICE          = parseFloat(settings.shipping_price)          // ej: 4.99

const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE
```

### Flujo Stripe (sin redirección, todo inline)
```
1. POST /api/checkout/intent
   → Valida stock de todos los items
   → Calcula total (subtotal + envío)
   → Crea Stripe PaymentIntent
   → Devuelve { clientSecret, orderId_temporal }

2. Frontend: Stripe Elements confirma el pago
   → stripe.confirmPayment({ clientSecret, ... })

3. POST /api/webhooks/stripe (event: payment_intent.succeeded)
   → Crea Order en BD con status='paid'
   → Descuenta stock de variants
   → Envía email de confirmación con Resend
   → Redirige a /checkout/confirmacion?order=[orderNumber]
```

### Autenticación Admin
```typescript
// En auth.ts, role en el JWT
// Usuarios admin: solo los definidos en ADMIN_EMAIL (env var)
// Middleware protege /admin/* → redirige a /login si no hay sesión o role !== 'admin'
// Clientes normales acceden a /cuenta/* con role === 'customer'
```

---

## 6. Diseño del Admin Panel

El panel `/admin` debe ser funcional, oscuro y limpio. **No usar Shadcn/UI ni componentes externos**, todo custom con Tailwind.

### Vistas requeridas:

**Dashboard** (`/admin`)
- Métricas: pedidos hoy, ingresos semana, productos activos, stock bajo (<5 unidades)
- Tabla de últimos 10 pedidos con estado visual

**Pedidos** (`/admin/pedidos`)
- Tabla filtrable por estado, fecha, búsqueda por email/número
- En detalle: ver items, cambiar estado (select), añadir número de tracking + URL
- Al marcar como "enviado" → se dispara email automático al cliente

**Productos** (`/admin/productos`)
- Lista con imagen thumbnail, nombre, precio, stock total, colección, activo toggle
- Formulario de edición:
  - Datos básicos (nombre, slug auto-generado, descripción, precio, comparePrice)
  - Selector de colección
  - Gestor de variantes: tabla editable con talla, color, hex, stock, SKU
  - Subida de imágenes (drag&drop, reordenable, primera = principal)
  - Toggle activo/inactivo, destacado

**Colecciones** (`/admin/colecciones`)
- CRUD simple: nombre, slug, descripción, imagen de portada

**Heroes** (`/admin/heroes`)
- Lista de heroes con preview, reordenable con drag&drop
- Formulario: título, subtítulo, texto CTA, URL CTA, imagen, color de fondo, activo

**Ajustes** (`/admin/ajustes`)
- Formulario con:
  - Precio de envío (€)
  - Umbral de envío gratis (€)
  - Número WhatsApp
  - Email de contacto

---

## 7. Diseño Frontend (Tienda)

### Paleta de colores (CSS variables en `globals.css`)
```css
:root {
  --color-bg:        #0A0A0A;
  --color-surface:   #141414;
  --color-border:    #1E1E1E;
  --color-gold:      #C9A84C;
  --color-gold-muted:#8A6F33;
  --color-cream:     #F5F0E8;
  --color-crimson:   #8B1A1A;
  --color-muted:     #6B6B6B;
  --color-white:     #FFFFFF;
}
```

### Tipografía
- Títulos/Display: **Cinzel** (Google Fonts) — peso 400, 700
- Cuerpo: **Crimson Pro** (Google Fonts) — peso 300, 400. Alternativa: DM Sans para UI pequeño.
- Monoespaciado (precios, SKU): **JetBrains Mono**

### Componentes clave

**Header:**
- Logo centrado en desktop, hamburger en mobile
- Barra superior sutil con "Envío gratis a partir de 60€"
- Icono carrito con badge animado (número de items)
- Icono cuenta (si logueado: avatar inicial; si no: icono persona)

**ProductCard:**
- Imagen cuadrada con hover que muestra segunda imagen (si existe)
- Badge "NUEVO" o "AGOTADO" en esquina
- Selector de talla rápido visible en hover (desktop)
- Precio en dorado, precio tachado si existe comparePrice

**CartDrawer:**
- Slide-over desde la derecha
- Items con imagen, variantes, qty +/−, eliminar
- Subtotal, si falta X€ para envío gratis (barra de progreso)
- CTA "Finalizar pedido" → /checkout

**CheckoutForm:**
- Paso 1: Datos de envío (nombre, dirección, ciudad, CP, provincia, teléfono)
  - Si logueado: mostrar direcciones guardadas como opción rápida
  - Opción "guardar dirección" para clientes registrados
- Paso 2: Pago con Stripe Elements (Card Element o Payment Element)
- Resumen del pedido siempre visible en columna derecha (desktop)

**Página de Producto:**
- Galería izquierda: imágenes grandes, thumbnails abajo
- Derecha: nombre, precio, descripción corta, selector variantes
- Variantes: botones de talla con estado (disponible/agotado/seleccionado)
- CTA "Añadir al carrito" prominente en dorado
- Descripción completa debajo con acordeón

---

## 8. Emails (react-email + Resend)

### OrderConfirmation.tsx
- Asunto: `Tu pedido 70v7 #{{orderNumber}} ha sido confirmado ✝️`
- Contenido: logo, número pedido, resumen items (imagen + nombre + talla + precio), total, dirección entrega, "Puedes ver tu pedido en: [enlace]"

### OrderShipped.tsx
- Asunto: `¡Tu pedido está en camino! 📦 #{{orderNumber}}`
- Contenido: número de seguimiento, URL de tracking, items del pedido

### PasswordReset.tsx
- Asunto: `Restablecer contraseña — 70v7`
- Link de reset con token que expira en 1h

---

## 9. Infraestructura Hetzner

### Requisitos previos en el servidor
```bash
# Node.js 20 LTS ya instalado (verificar con: node --version)
# MySQL ya instalado y corriendo (verificar con: mysql --version)
# Nginx instalado
# Certbot instalado (para SSL)
```

### Configuración Nginx (`/etc/nginx/sites-available/70v7`)
```nginx
server {
    listen 80;
    server_name 70v7.es www.70v7.es;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name 70v7.es www.70v7.es;

    ssl_certificate     /etc/letsencrypt/live/70v7.es/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/70v7.es/privkey.pem;

    # Límite para subida de imágenes desde admin
    client_max_body_size 20M;

    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    # Servir imágenes directamente por Nginx (más rápido)
    location /images/ {
        alias /var/www/70v7/public/images/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

### PM2 (`ecosystem.config.js`)
```javascript
module.exports = {
  apps: [{
    name: '70v7',
    script: 'node_modules/.bin/next',
    args: 'start',
    cwd: '/var/www/70v7',
    instances: 1,
    autorestart: true,
    watch: false,
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
    }
  }]
}
```

### Script de despliegue (`deploy.sh`)
```bash
#!/bin/bash
cd /var/www/70v7
git pull origin main
npm ci --production=false
npx prisma migrate deploy
npm run build
pm2 restart 70v7
echo "✅ Desplegado correctamente"
```

### Crear BD MySQL
```sql
CREATE DATABASE 70v7_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER '70v7_user'@'localhost' IDENTIFIED BY 'password_seguro_aqui';
GRANT ALL PRIVILEGES ON 70v7_db.* TO '70v7_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## 10. Plan de Ejecución (Fases para Claude Code)

### FASE 1 — Setup y Base de Datos
```
[ ] Crear proyecto Next.js 15: npx create-next-app@latest 70v7 --typescript --tailwind --app
[ ] Instalar dependencias: prisma, @prisma/client, mysql2, next-auth, stripe, resend, react-email, zustand, @stripe/react-stripe-js, @stripe/stripe-js
[ ] Configurar prisma/schema.prisma (schema completo de arriba)
[ ] npx prisma migrate dev --name init
[ ] Crear lib/db.ts, lib/stripe.ts, lib/auth.ts, lib/resend.ts
[ ] Configurar middleware.ts (proteger /admin y /cuenta)
```

### FASE 2 — API Routes
```
[ ] GET  /api/products — listado con ?collection=&featured=&page=
[ ] GET  /api/products/[slug] — detalle con imágenes y variantes
[ ] GET  /api/collections — todas las colecciones activas
[ ] POST /api/cart/validate — validar stock de items antes de checkout
[ ] POST /api/checkout/intent — crear PaymentIntent Stripe
[ ] POST /api/webhooks/stripe — procesar payment_intent.succeeded
[ ] CRUD /api/admin/products, orders, heroes, settings (protegidas)
[ ] GET/POST /api/account/orders — pedidos del cliente logueado
```

### FASE 3 — Frontend Tienda
```
[ ] globals.css con variables de color + tipografías Google Fonts
[ ] components/ui/ — Button, Input, Modal, Badge, Skeleton (loading states)
[ ] components/store/Header.tsx — nav con carrito y cuenta
[ ] components/store/Footer.tsx
[ ] lib/cart.ts — Zustand store con persistencia localStorage
[ ] app/(store)/page.tsx — Home con HeroSlider + featured products + colecciones
[ ] app/(store)/tienda/page.tsx — Catálogo con filtro por colección y talla
[ ] app/(store)/tienda/[slug]/page.tsx — Producto con galería y selector variantes
[ ] app/(store)/colecciones/[slug]/page.tsx
[ ] app/(store)/checkout/page.tsx — Checkout con Stripe Elements
[ ] app/(store)/checkout/confirmacion/page.tsx
[ ] app/(store)/tallajes/page.tsx — estática con tabla de tallas
```

### FASE 4 — Autenticación y Cuenta Cliente
```
[ ] Configurar Auth.js v5 con Credentials provider (email + bcrypt)
[ ] app/(auth)/login/page.tsx
[ ] app/(auth)/registro/page.tsx
[ ] app/(cuenta)/cuenta/page.tsx — historial de pedidos
[ ] app/(cuenta)/cuenta/pedidos/[id]/page.tsx — detalle pedido
[ ] Recuperación de contraseña por email (token + Resend)
```

### FASE 5 — Panel Admin
```
[ ] app/admin/layout.tsx — sidebar, verificar role='admin'
[ ] app/admin/page.tsx — dashboard con métricas
[ ] app/admin/pedidos/ — lista + detalle con cambio de estado y tracking
[ ] app/admin/productos/ — lista + formulario completo
[ ] app/admin/colecciones/
[ ] app/admin/heroes/ — con reordenado drag&drop (usar @dnd-kit/core)
[ ] app/admin/ajustes/ — precio envío, umbral gratis, WhatsApp
```

### FASE 6 — Emails
```
[ ] emails/OrderConfirmation.tsx
[ ] emails/OrderShipped.tsx (se dispara desde admin al marcar shipped)
[ ] emails/PasswordReset.tsx
[ ] Integrar llamadas a Resend en webhook y rutas de admin
```

### FASE 7 — Migración de Datos
```
[ ] Ejecutar scripts/download-woo-images.js → llena /public/images/
[ ] Exportar CSV de WooCommerce
[ ] Ejecutar scripts/migrate-woo-data.js
[ ] Verificar manualmente productos, stock, imágenes
[ ] Insertar heroes iniciales desde admin
```

### FASE 8 — Deploy y Cutover
```
[ ] Subir código a Hetzner (/var/www/70v7)
[ ] Configurar .env en servidor
[ ] npx prisma migrate deploy
[ ] npm run build && pm2 start ecosystem.config.js
[ ] Configurar Nginx + certbot (SSL)
[ ] Probar Stripe en modo live con compra real
[ ] Registrar webhook de Stripe en dashboard con URL de producción
[ ] Cambiar A record DNS en Hostalia → IP Hetzner
[ ] Verificar todo, poner WP en modo mantenimiento
[ ] Monitorizar 48h antes de eliminar WP
```

---

## 11. Dependencias del package.json

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@prisma/client": "^5.0.0",
    "next-auth": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "stripe": "^14.0.0",
    "@stripe/react-stripe-js": "^2.0.0",
    "@stripe/stripe-js": "^3.0.0",
    "resend": "^3.0.0",
    "@react-email/components": "^0.0.20",
    "react-email": "^2.0.0",
    "zustand": "^4.5.0",
    "@dnd-kit/core": "^6.0.0",
    "@dnd-kit/sortable": "^8.0.0",
    "slugify": "^1.6.0",
    "zod": "^3.22.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^19.0.0",
    "@types/bcryptjs": "^2.4.6",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/typography": "^0.5.0"
  }
}
```

---

## 12. Notas Importantes para Claude Code

1. **Nunca** mostrar errores técnicos al usuario en la tienda. Siempre mensajes amigables.
2. **Stock:** Al añadir al carrito NO descontar stock. Descontar SOLO en el webhook de Stripe tras pago confirmado. Validar disponibilidad justo antes de crear el PaymentIntent.
3. **Webhooks Stripe:** SIEMPRE verificar la firma (`stripe.webhooks.constructEvent`) antes de procesar.
4. **Imágenes admin:** Para la subida de imágenes desde el panel, usar `FormData` → guardar en `/public/images/productos/[slug]/`. Next.js las sirve estáticamente.
5. **SEO:** Usar `generateMetadata()` en cada página de producto y colección. El slug del producto es la URL.
6. **Revalidación:** Usar `revalidatePath` o `revalidateTag` en las rutas de admin que modifiquen productos/heroes para que el sitio se actualice sin rebuild completo.
7. **Responsive:** Diseñar mobile-first. El carrito en mobile es pantalla completa, no drawer.
8. **Guest checkout:** Permitir compra sin registro. Preguntar al final si quiere crear cuenta con la contraseña (el email ya lo tiene).
9. **Pedido mínimo:** No hay. Envío a Península y Baleares únicamente (validar CP en checkout).
