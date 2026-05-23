# Plan de Deploy: prueba.70v7.es + Cutover a produccion

> Migración de WordPress (hosting externo) a Next.js (Hetzner 91.107.235.70)
> Sin downtime: staging primero, validación, y luego cambio DNS.

---

## Estado de cada fase

- [x] **FASE 0** — Preparación local (bugs corregidos, archivos deploy creados, build OK)
- [ ] **FASE 1** — DNS (crear registro A para prueba.70v7.es)
- [ ] **FASE 2** — Servidor Hetzner (clonar, .env, build, PM2)
- [ ] **FASE 3** — Nginx + SSL (server block + certbot)
- [ ] **FASE 4** — Validación en prueba.70v7.es (checklist funcional)
- [ ] **FASE 5** — Cutover a producción (DNS 70v7.es → Hetzner)
- [ ] **FASE 6** — Post-cutover y rollback si necesario

---

## FASE 0 — Preparacion local (COMPLETADA)

### Bugs corregidos
1. `.env`: `STRIPE_PUBLIC_KEY` → `NEXT_PUBLIC_STRIPE_PUBLIC_KEY` (Next.js requiere prefijo para cliente)
2. `.env`: Añadido `ADMIN_PASSWORD` (lib/auth.ts lo necesita para login admin)
3. Schemas Zod en `app/api/admin/products/route.ts` y `[id]/route.ts`: `size`/`color` cambiados de `.nullable()` a `.default("")` (alineado con schema Prisma)

### Archivos creados
- `ecosystem.config.js` — PM2 config (staging puerto 3001, produccion puerto 3000)
- `deploy-staging.sh` — Script deploy staging
- `deploy.sh` — Script deploy produccion
- `app/layout.tsx` — noindex/nofollow condicional para staging

### Pendiente de esta fase
- [ ] Commitear todos los cambios pendientes (Fase 6 emails + correcciones + deploy files)
- [ ] Decidir si incluir `public/images/` en git o transferir via rsync
- [ ] Push a origin/main

---

## FASE 1 — DNS

### Acción manual en el registrador de dominio (Hostalia u otro)

1. Ir a la gestión DNS de `70v7.es`
2. Crear registro:
   - **Tipo**: A
   - **Host/Name**: `prueba`
   - **Valor**: `91.107.235.70`
   - **TTL**: 300
3. **NO tocar** los registros de `70v7.es` ni `www.70v7.es`

### Verificar propagación
```bash
nslookup prueba.70v7.es
# o
dig prueba.70v7.es +short
# Debe devolver: 91.107.235.70
```

> La propagación tarda entre 5 minutos y 48 horas según el registrador.

---

## FASE 2 — Servidor Hetzner

> Todos los comandos via `ssh maraya`

### 2.1 Verificar que no hay conflictos de puertos
```bash
sudo ss -tlnp | grep -E '3000|3001'
```

### 2.2 Clonar repositorio
```bash
cd /var/www
git clone https://github.com/Neorilas/70v7.git 70v7-staging
```

> Si el repo es privado, usar PAT:
> `git clone https://<TOKEN>@github.com/Neorilas/70v7.git 70v7-staging`

### 2.3 Crear .env en el servidor

```bash
cat > /var/www/70v7-staging/.env << 'ENVEOF'
DATABASE_URL="postgresql://seventy_v7:Sv7_Pr1sm4_2026!@127.0.0.1:5432/seventy_v7?schema=public&connection_limit=5"

NEXTAUTH_SECRET="CAMBIAR_POR_VALOR_GENERADO"
NEXTAUTH_URL="https://prueba.70v7.es"

NEXT_PUBLIC_STRIPE_PUBLIC_KEY="pk_test_TU_CLAVE_TEST_AQUI"
STRIPE_SECRET_KEY="sk_test_TU_CLAVE_TEST_AQUI"
STRIPE_WEBHOOK_SECRET="whsec_SE_RELLENA_EN_PASO_2.7"

RESEND_API_KEY="re_TU_CLAVE_AQUI"
FROM_EMAIL="pedidos@70v7.es"

ADMIN_EMAIL="admin@70v7.es"
ADMIN_PASSWORD="TU_PASSWORD_ADMIN_AQUI"
NEXT_PUBLIC_SITE_URL="https://prueba.70v7.es"
ENVEOF
```

### 2.4 Generar NEXTAUTH_SECRET
```bash
openssl rand -base64 32
# Copiar el resultado y pegarlo en .env como NEXTAUTH_SECRET
```

### 2.5 Instalar dependencias y build
```bash
cd /var/www/70v7-staging
npm ci --production=false
npx prisma generate
npm run build
```

> Nota: No hay `prisma/migrations/`. La BD ya existe con datos de WooCommerce.
> Si hay drift del schema: `npx prisma db push` (una sola vez).

### 2.6 Verificar conexión a la BD
```bash
cd /var/www/70v7-staging
node -e "const{PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.product.count().then(c=>{console.log('Products:',c);p.\$disconnect()})"
```
> Debe mostrar `Products: 56`

### 2.7 Arrancar con PM2
```bash
cd /var/www/70v7-staging
pm2 start ecosystem.config.js --only 70v7-staging
pm2 save
```

Verificar:
```bash
pm2 status
curl -s http://localhost:3001 | head -20
```

### 2.8 Registrar webhook Stripe (modo test)

1. Ir a [Stripe Dashboard](https://dashboard.stripe.com/test/webhooks) (modo **Test**)
2. "Add endpoint"
3. URL: `https://prueba.70v7.es/api/webhooks/stripe`
4. Eventos: `payment_intent.succeeded`
5. Copiar el signing secret (`whsec_...`)
6. Actualizar en el servidor:
```bash
# Editar .env y poner el whsec_ correcto en STRIPE_WEBHOOK_SECRET
nano /var/www/70v7-staging/.env
# Rebuild
cd /var/www/70v7-staging && npm run build && pm2 restart 70v7-staging
```

---

## FASE 3 — Nginx + SSL

### 3.1 Crear server block

```bash
sudo tee /etc/nginx/sites-available/70v7-staging << 'NGINXEOF'
server {
    listen 80;
    server_name prueba.70v7.es;

    location / {
        proxy_pass         http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 20M;

    location /images/ {
        alias /var/www/70v7-staging/public/images/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
NGINXEOF
```

### 3.2 Habilitar y verificar
```bash
sudo ln -s /etc/nginx/sites-available/70v7-staging /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3.3 Obtener SSL
```bash
sudo certbot --nginx -d prueba.70v7.es
```

### 3.4 Verificar
```bash
curl -I https://prueba.70v7.es
```

---

## FASE 4 — Validación en prueba.70v7.es

### Checklist funcional

**Tienda:**
- [ ] Homepage carga: hero slider, productos destacados, colecciones
- [ ] Catálogo `/tienda`: 56 productos visibles, filtro por colección funciona
- [ ] Detalle producto: galería de imágenes, selector tallas/colores, indicador de stock
- [ ] Carrito: añadir productos, quitar, cambiar cantidad, persistencia al recargar
- [ ] Barra de envío gratis funciona (progreso hacia umbral)

**Checkout:**
- [ ] Formulario de envío valida correctamente
- [ ] Stripe Elements carga (el formulario de tarjeta aparece)
- [ ] Pago con tarjeta test `4242 4242 4242 4242` (cualquier fecha futura, cualquier CVC)
- [ ] Redirige a página de confirmación
- [ ] Email de confirmación llega (verificar en [Resend Dashboard](https://resend.com/emails))

**Auth:**
- [ ] Registro nuevo cliente en `/registro`
- [ ] Login en `/login`
- [ ] Dashboard cliente `/cuenta` muestra pedidos
- [ ] Recuperación de contraseña: email llega y enlace de reset funciona

**Admin:**
- [ ] Login con ADMIN_EMAIL + ADMIN_PASSWORD
- [ ] Dashboard muestra métricas
- [ ] Lista pedidos muestra el pedido test
- [ ] Cambiar estado pedido a "enviado" → email de envío llega
- [ ] CRUD productos funciona (crear, editar, toggle activo)
- [ ] CRUD colecciones funciona
- [ ] Heroes: gestión y drag & drop reorder
- [ ] Ajustes: precio envío y umbral se guardan

**Técnico:**
- [ ] View source: confirmar `<meta name="robots" content="noindex, nofollow">`
- [ ] Mobile responsive (probar en móvil o DevTools)
- [ ] PM2 logs limpios: `pm2 logs 70v7-staging --lines 50`
- [ ] Stripe webhook entrega exitosa en dashboard
- [ ] Imágenes cargan correctamente (sin 404 en DevTools > Network)

---

## FASE 5 — Cutover a produccion

> Elegir una hora de bajo tráfico (ej. martes 10:00)

### 5.1 Preparar instancia de producción en Hetzner

```bash
cd /var/www
git clone https://github.com/Neorilas/70v7.git 70v7
```

### 5.2 Crear .env de producción

```bash
cat > /var/www/70v7/.env << 'ENVEOF'
DATABASE_URL="postgresql://seventy_v7:Sv7_Pr1sm4_2026!@127.0.0.1:5432/seventy_v7?schema=public&connection_limit=5"

NEXTAUTH_SECRET="GENERAR_NUEVO_CON_openssl_rand_base64_32"
NEXTAUTH_URL="https://70v7.es"

NEXT_PUBLIC_STRIPE_PUBLIC_KEY="pk_live_TU_CLAVE_LIVE"
STRIPE_SECRET_KEY="sk_live_TU_CLAVE_LIVE"
STRIPE_WEBHOOK_SECRET="whsec_SE_RELLENA_DESPUES"

RESEND_API_KEY="re_TU_CLAVE"
FROM_EMAIL="pedidos@70v7.es"

ADMIN_EMAIL="admin@70v7.es"
ADMIN_PASSWORD="TU_PASSWORD_ADMIN"
NEXT_PUBLIC_SITE_URL="https://70v7.es"
ENVEOF
```

### 5.3 Build y arrancar
```bash
cd /var/www/70v7
npm ci --production=false
npx prisma generate
npm run build
pm2 start ecosystem.config.js --only 70v7
pm2 save
```

### 5.4 Registrar webhook Stripe (modo LIVE)

1. [Stripe Dashboard Live](https://dashboard.stripe.com/webhooks) (modo **Live**)
2. Endpoint: `https://70v7.es/api/webhooks/stripe`
3. Eventos: `payment_intent.succeeded`
4. Copiar `whsec_...` → actualizar `.env` → rebuild:
```bash
cd /var/www/70v7 && npm run build && pm2 restart 70v7
```

### 5.5 Crear Nginx para producción

```bash
sudo tee /etc/nginx/sites-available/70v7 << 'NGINXEOF'
server {
    listen 80;
    server_name 70v7.es www.70v7.es;

    location / {
        proxy_pass         http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 20M;

    location /images/ {
        alias /var/www/70v7/public/images/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
NGINXEOF

sudo ln -s /etc/nginx/sites-available/70v7 /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5.6 Secuencia de cutover

```
1. Poner WordPress en modo mantenimiento
2. Cambiar DNS en registrador:
   - A record: 70v7.es    → 91.107.235.70
   - A record: www.70v7.es → 91.107.235.70
3. Esperar propagación (~15-60 min):
   dig 70v7.es +short  # debe dar 91.107.235.70
4. Obtener SSL:
   sudo certbot --nginx -d 70v7.es -d www.70v7.es
5. Verificar: https://70v7.es carga correctamente
6. Hacer compra real con tarjeta (y refund inmediato en Stripe)
7. Confirmar que email de confirmación llega
```

---

## FASE 6 — Rollback (si algo falla)

### Rollback inmediato (< 5 minutos)
1. Cambiar DNS de `70v7.es` y `www.70v7.es` de vuelta a la IP del hosting WordPress
2. Quitar WordPress de modo mantenimiento
3. Los usuarios vuelven al WP en ~5 min (TTL 300)

### Depurar sin afectar producción
- `prueba.70v7.es` sigue activo e independiente
- Diagnosticar y corregir ahí antes de reintentar el cutover

### Notas importantes
- Mantener WordPress activo al menos **2 semanas** post-cutover
- Si hubo pedidos reales en el nuevo sistema antes del rollback, están en PostgreSQL (no en WooCommerce) — reconciliar manualmente

---

## Riesgos conocidos

### BD compartida staging/producción
- Ambos entornos usan la misma BD `seventy_v7`
- Staging usa Stripe test → pedidos test tienen `stripePaymentIntent` con prefijo `pi_test_`
- Cambios desde admin en staging (editar productos, precios) afectan datos reales
- **Recomendación futura**: BD separada para staging

### Imágenes
- Están en `public/images/` y se despliegan con git
- Nginx las sirve directamente (bypass Node.js) desde la location `/images/`
- Si se añaden imágenes nuevas desde admin, se guardan en el filesystem del servidor

---

## Referencia rápida de comandos

| Acción | Comando |
|---|---|
| SSH al servidor | `ssh maraya` |
| Ver estado PM2 | `pm2 status` |
| Logs staging | `pm2 logs 70v7-staging --lines 50` |
| Logs producción | `pm2 logs 70v7 --lines 50` |
| Restart staging | `pm2 restart 70v7-staging` |
| Restart producción | `pm2 restart 70v7` |
| Deploy staging | `bash /var/www/70v7-staging/deploy-staging.sh` |
| Deploy producción | `bash /var/www/70v7/deploy.sh` |
| Verificar Nginx | `sudo nginx -t` |
| Recargar Nginx | `sudo systemctl reload nginx` |
| Verificar BD | `node -e "..."` (ver paso 2.6) |
| Túnel SSH (dev local) | `npm run db:tunnel` |
