# 70v7 — Proyecto E-commerce

## Repositorio
- GitHub: https://github.com/Neorilas/70v7
- Branch principal: main

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Prisma v5 + MySQL (Hetzner)
- Auth.js v5 (next-auth beta) — JWT + roles (admin/customer)
- Stripe (pagos inline) + Resend (emails) + Zustand (carrito)
- Despliegue: PM2 + Nginx en Hetzner

## Estructura clave
- `prisma/schema.prisma` — 11 modelos (Collection, Product, ProductVariant, Customer, Order, Hero, StoreSetting...)
- `lib/` — db.ts, auth.ts, stripe.ts, resend.ts, cart.ts, utils.ts
- `middleware.ts` — protege /admin y /cuenta con JWT
- `CONTEXTO_PROYECTO.md` — documento completo del proyecto con plan de 8 fases

## Estado actual
- FASE 1 completada: setup, dependencias, Prisma schema, auth, middleware, estilos base
- Siguiente: FASE 2 (API Routes)

## Notas
- Prisma v5 (no v6+) porque no existe adapter MySQL para v6
- Import Prisma: `from "@prisma/client"` (genera en node_modules)
- Next.js 16 depreca middleware convention — aviso en build pero funciona
- `.env` no se commitea (en .gitignore)
