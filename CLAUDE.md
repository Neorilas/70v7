# 70v7 — Proyecto E-commerce

## Repositorio
- GitHub: https://github.com/Neorilas/70v7
- Branch principal: main

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Prisma v5 + PostgreSQL 16 (Hetzner Docker, bind 127.0.0.1:5432)
- Auth.js v5 (next-auth beta) — JWT + roles (admin/customer)
- Stripe (pagos inline) + Resend (emails) + Zustand (carrito)
- Despliegue: PM2 + Nginx en Hetzner

## Hetzner (compartido con maraya, fundación, bolsa-análisis)
- IP: 91.107.235.70 — SSH alias `maraya` (key `~/.ssh/maraya_hetzner`)
- PostgreSQL 16 en Docker container `maraya-postgres`
- BD: `seventy_v7` / User: `seventy_v7` / Pass: en `.env` (no se commitea)
- Túnel SSH dev: `ssh -N -L 55433:127.0.0.1:5432 maraya`
- DATABASE_URL local: `postgresql://seventy_v7:<contraseña del .env>@127.0.0.1:55433/seventy_v7`

## Estructura clave
- `prisma/schema.prisma` — 11 modelos (Collection, Product, ProductVariant, Customer, Order, Hero, StoreSetting...)
- `lib/` — db.ts, auth.ts, stripe.ts, resend.ts, cart.ts, utils.ts
- `middleware.ts` — protege /admin y /cuenta con JWT
- `CONTEXTO_PROYECTO.md` — documento completo del proyecto con plan de 8 fases

## Estado actual
- FASE 1 completada: setup, dependencias, Prisma schema, auth, middleware, estilos base
- FASE 7 completada: migración de datos WooCommerce (56 productos, 320 variantes, 125 imágenes, 8 colecciones)
- Siguiente: FASE 2 (API Routes)

## Notas
- Prisma v5 (no v6+) por compatibilidad
- Import Prisma: `from "@prisma/client"` (genera en node_modules)
- BD cambió de MySQL a PostgreSQL (comparte el Postgres 16 de Hetzner con maraya)
- Next.js 16 depreca middleware convention — aviso en build pero funciona
- `.env` no se commitea (en .gitignore)
- Scripts migración: `scripts/download-woo-images.js` y `scripts/migrate-woo-data.js`
