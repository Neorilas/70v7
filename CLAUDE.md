# 70v7 — Proyecto E-commerce

## Repositorio
- GitHub: https://github.com/Neorilas/70v7
- Branch principal: main

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Prisma v5 + PostgreSQL 16 (Hetzner Docker, bind 127.0.0.1:5432)
- Auth.js v5 (next-auth beta) — JWT + roles (admin/customer)
- Stripe (pagos inline) + Resend (emails) + Zustand (carrito)
- Despliegue: Docker + Caddy compartido en Hetzner

## Hetzner (compartido con maraya, fundación, bolsa-análisis)
- IP: 91.107.235.70 — SSH alias `maraya` (key `~/.ssh/maraya_hetzner`)
- PostgreSQL 16 en Docker container `maraya-postgres`
- BD: `seventy_v7` / User: `seventy_v7` / Pass: en `.env` (no se commitea)
- Túnel SSH dev: `ssh -N -L 55433:127.0.0.1:5432 maraya`
- DATABASE_URL local: `postgresql://seventy_v7:<contraseña del .env>@127.0.0.1:55433/seventy_v7`

## Estructura clave
- `docs/MAPA_CODIGO.md` — **leer antes de buscar**. Actualizar en el mismo commit que el cambio
- `prisma/schema.prisma` — 11 modelos + PasswordResetToken + enum OrderStatus + PostgreSQL
- `lib/` — db.ts, auth.ts, stripe.ts, resend.ts, cart.ts, utils.ts
- `middleware.ts` — protege /admin y /cuenta con JWT
- `CONTEXTO_PROYECTO.md` — documento completo del proyecto con plan de 8 fases

## Estado actual
- FASES 1–7 completadas: setup, API routes, frontend tienda, auth/cuenta, admin, emails, migración datos
- FASE 8 en progreso: Docker + Caddy preparados, falta deploy en `70v7.91-107-235-70.sslip.io` y cutover a `70v7.es`
- **Tests**: Vitest configurado, 137 tests, cobertura >90%
- Siguiente: deploy temporal → validación → cutover

## Normas de desarrollo
- Cobertura de tests mínima: **90%**
- `docs/MAPA_CODIGO.md` se actualiza con cada cambio
- No cerrar fase sin cumplir cobertura

## Notas
- Prisma v5 (no v6+) por compatibilidad
- Import Prisma: `from "@prisma/client"` (genera en node_modules)
- BD cambió de MySQL a PostgreSQL (comparte el Postgres 16 de Hetzner con maraya)
- Next.js 16 depreca middleware convention — aviso en build pero funciona
- `.env` no se commitea (en .gitignore)
- Scripts migración: `scripts/download-woo-images.js` y `scripts/migrate-woo-data.js`
