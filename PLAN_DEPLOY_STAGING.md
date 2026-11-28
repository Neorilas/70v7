# Plan de Deploy: 70v7 (Next.js → Hetzner con Docker + Caddy)

> Migración de WordPress (hosting externo) a Next.js en Hetzner (91.107.235.70).
> Dos pasos: web temporal en sslip.io → cutover al dominio real.

---

## Estado de cada fase

- [ ] **FASE 1** — Web temporal (`70v7.91-107-235-70.sslip.io`)
- [ ] **FASE 2** — Validación funcional completa
- [ ] **FASE 3** — Cutover a producción (`70v7.es`)
- [ ] **FASE 4** — Post-cutover y rollback si necesario

---

## FASE 1 — Web temporal en sslip.io

> La app corre en un contenedor Docker detrás del Caddy compartido.
> El dominio `70v7.91-107-235-70.sslip.io` resuelve solo a la IP y Caddy
> saca certificado HTTPS automáticamente. No hace falta tocar DNS.

### 1.1 Preparar el servidor

```bash
ssh maraya

# Crear carpeta del proyecto
mkdir -p /var/www/70v7
cd /var/www/70v7

# Clonar repo
git clone https://github.com/Neorilas/70v7.git .
```

### 1.2 Crear `.env`

```bash
cat > /var/www/70v7/.env << 'ENVEOF'
DATABASE_URL="postgresql://seventy_v7:<contraseña>@maraya-postgres:5432/seventy_v7?schema=public&connection_limit=5"

NEXTAUTH_SECRET="<generar con: openssl rand -base64 32>"
NEXTAUTH_URL="https://70v7.91-107-235-70.sslip.io"

NEXT_PUBLIC_STRIPE_PUBLIC_KEY="pk_test_TU_CLAVE_TEST"
STRIPE_SECRET_KEY="sk_test_TU_CLAVE_TEST"
STRIPE_WEBHOOK_SECRET="whsec_SE_RELLENA_DESPUES"

RESEND_API_KEY="re_TU_CLAVE"
FROM_EMAIL="pedidos@70v7.es"

ADMIN_EMAIL="admin@70v7.es"
ADMIN_PASSWORD="<tu password admin>"
NEXT_PUBLIC_SITE_URL="https://70v7.91-107-235-70.sslip.io"
ENVEOF
```

> `DATABASE_URL` usa `maraya-postgres:5432` (container-to-container por
> `maraya_default`), no `127.0.0.1`.

### 1.3 Build y arrancar

```bash
cd /var/www/70v7

# Comprobar RAM (mínimo 1200 MB)
awk '/MemAvailable/ {printf "RAM disponible: %d MB\n", $2/1024}' /proc/meminfo

# Build y arrancar
docker compose build --pull
docker compose up -d

# Limpiar caché de build (norma del servidor)
docker builder prune -f --max-used-space 2GB
docker image prune -f

# Comprobar
docker ps --filter name=70v7-app
docker logs 70v7-app --tail 20
```

O usar el script de deploy directamente:
```bash
bash /var/www/70v7/deploy.sh
```

### 1.4 Añadir bloque en el Caddyfile

```bash
# Editar (sin cambiar inodo: cat nuevo > Caddyfile)
cd /root/caddy

# Validar primero la sintaxis con el bloque nuevo:
cat Caddyfile > Caddyfile.antes-70v7-sslip
cat >> Caddyfile << 'CADDY'

70v7.91-107-235-70.sslip.io {
	reverse_proxy 70v7-app:3000
}
CADDY

# Validar y recargar (no reiniciar: tumba todos los sitios)
docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
```

### 1.5 Verificar

```bash
# HTTPS y certificado
curl -sI https://70v7.91-107-235-70.sslip.io | head -5

# noindex (debe estar porque SITE_URL no contiene "70v7.es")
curl -s https://70v7.91-107-235-70.sslip.io | grep -i "noindex"

# API devuelve productos
curl -s https://70v7.91-107-235-70.sslip.io/api/products | python3 -c "import sys,json; d=json.load(sys.stdin); print(f'{d[\"total\"]} productos')"
```

### 1.6 Registrar webhook Stripe (modo TEST)

1. [Stripe Dashboard Test](https://dashboard.stripe.com/test/webhooks)
2. Endpoint: `https://70v7.91-107-235-70.sslip.io/api/webhooks/stripe`
3. Eventos: `payment_intent.succeeded`
4. Copiar `whsec_...` → actualizar `.env`:
```bash
cd /var/www/70v7 && nano .env
# Cambiar STRIPE_WEBHOOK_SECRET=whsec_...
docker compose up -d --no-deps --force-recreate app
```

---

## FASE 2 — Validación funcional

### Checklist

**Tienda:**
- [ ] Homepage carga: hero, productos destacados, colecciones
- [ ] Catálogo `/tienda`: productos visibles, filtro por colección, paginación
- [ ] Detalle producto: imagen, selector tallas, descripción
- [ ] Carrito: añadir, cambiar cantidad, persistencia al recargar
- [ ] Barra de envío gratis funciona

**Checkout:**
- [ ] Formulario de envío valida correctamente
- [ ] Stripe Elements carga (formulario de tarjeta)
- [ ] Pago con tarjeta test `4242 4242 4242 4242`
- [ ] Redirige a página de confirmación
- [ ] Email de confirmación llega (verificar en Resend Dashboard)

**Auth:**
- [ ] Registro nuevo cliente en `/registro`
- [ ] Login en `/login`
- [ ] Dashboard cliente `/cuenta` muestra pedidos
- [ ] Recuperación de contraseña funciona

**Admin:**
- [ ] Login con ADMIN_EMAIL + ADMIN_PASSWORD
- [ ] Dashboard muestra métricas
- [ ] CRUD productos/colecciones/heroes
- [ ] Cambiar estado pedido → email de envío

**Técnico:**
- [ ] `<meta name="robots" content="noindex, nofollow">` presente
- [ ] Mobile responsive
- [ ] Docker logs limpios: `docker logs 70v7-app --tail 50`
- [ ] Imágenes cargan correctamente

---

## FASE 3 — Cutover a producción (`70v7.es`)

> Elegir hora de bajo tráfico (ej. martes 10:00).

### 3.1 Actualizar `.env` para producción

```bash
cd /var/www/70v7
nano .env
# Cambiar:
#   NEXTAUTH_URL=https://70v7.es
#   NEXT_PUBLIC_SITE_URL=https://70v7.es
#   NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_live_...
#   STRIPE_SECRET_KEY=sk_live_...
#   STRIPE_WEBHOOK_SECRET=whsec_SE_RELLENA_DESPUES
```

### 3.2 Rebuild (el noindex desaparece al tener SITE_URL con "70v7.es")

```bash
cd /var/www/70v7
docker compose build
docker compose up -d --no-deps --force-recreate app

# Limpiar caché
docker builder prune -f --max-used-space 2GB
docker image prune -f
```

### 3.3 Registrar webhook Stripe (modo LIVE)

1. [Stripe Dashboard Live](https://dashboard.stripe.com/webhooks) (modo **Live**)
2. Endpoint: `https://70v7.es/api/webhooks/stripe`
3. Eventos: `payment_intent.succeeded`
4. Copiar `whsec_...` → actualizar `.env` → rebuild:
```bash
cd /var/www/70v7 && nano .env
docker compose up -d --no-deps --force-recreate app
```

### 3.4 Actualizar Caddyfile

```bash
cd /root/caddy
cat Caddyfile > Caddyfile.antes-70v7-produccion

# Reemplazar el bloque sslip.io por:
# 1. Bloque de producción
# 2. Redirect del sslip.io al dominio real
```

El Caddyfile debe quedar con estos bloques para 70v7:

```
70v7.es, www.70v7.es {
	reverse_proxy 70v7-app:3000
}

70v7.91-107-235-70.sslip.io {
	redir https://70v7.es{uri} permanent
}
```

```bash
docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
```

### 3.5 Cambiar DNS

En el registrador de `70v7.es` (Hostalia):
1. Poner WordPress en modo mantenimiento
2. Cambiar registros:
   - **A** `70v7.es` → `91.107.235.70`
   - **A** `www.70v7.es` → `91.107.235.70`
   - **TTL**: 300
3. Esperar propagación:
```bash
nslookup -type=A 70v7.es ns10.servicio-online.net
# Debe dar 91.107.235.70
```

> Recargar Caddy solo cuando el DNS autoritativo ya resuelva a la IP nueva.
> Si no, los certificados tardan horas por el backoff de Let's Encrypt.

### 3.6 Verificar producción

```bash
# HTTPS y certificado
curl -sI https://70v7.es | head -5

# NO debe tener noindex
curl -s https://70v7.es | grep -i "noindex"
# (no debe devolver nada)

# Redirect del sslip
curl -sI https://70v7.91-107-235-70.sslip.io | grep Location
# Debe ser: Location: https://70v7.es/

# Compra real con tarjeta + refund inmediato en Stripe
# Email de confirmación llega
```

---

## FASE 4 — Post-cutover y rollback

### Si algo falla: rollback inmediato (< 5 min)
1. Cambiar DNS de `70v7.es` y `www.70v7.es` de vuelta a la IP de WordPress
2. Quitar WordPress de modo mantenimiento
3. Los usuarios vuelven al WP en ~5 min (TTL 300)

### Post-cutover
- Mantener WordPress activo al menos **2 semanas**
- Si hubo pedidos en el nuevo sistema antes del rollback, están en PostgreSQL — reconciliar manualmente
- El sslip.io queda como redirect permanente

---

## Riesgos conocidos

### BD compartida temporal/producción
- Ambos entornos usan la misma BD `seventy_v7`
- Staging usa Stripe test → pedidos test tienen `stripePaymentIntent` con prefijo `pi_test_`
- Cambios desde admin en staging (editar productos, precios) afectan datos reales
- **Recomendación futura**: BD separada para staging

### Imágenes
- Están en `public/images/` y se despliegan con git (dentro de la imagen Docker)
- Si se suben imágenes desde admin, se guardan dentro del contenedor y se **pierden al recrear**
- **Pendiente**: montar un volumen para `/app/public/images/productos/` si se necesita subir desde admin

### Memoria del servidor
- El contenedor tiene `mem_limit: 512m`
- El build necesita al menos 1200 MB libres (el script lo comprueba)
- Si falla el build por OOM: parar contenedores no esenciales temporalmente

---

## Referencia rápida

| Acción | Comando |
|---|---|
| SSH al servidor | `ssh maraya` |
| Deploy | `ssh maraya 'cd /var/www/70v7 && bash deploy.sh'` |
| Ver contenedor | `docker ps --filter name=70v7-app` |
| Logs | `docker logs 70v7-app --tail 50` |
| Logs en vivo | `docker logs 70v7-app -f` |
| Restart | `docker compose -f /var/www/70v7/docker-compose.yml restart app` |
| Rebuild rápido | `cd /var/www/70v7 && docker compose up -d --build --no-deps app` |
| Health | `docker inspect --format='{{.State.Health.Status}}' 70v7-app` |
| Recargar Caddy | `docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile` |
| Túnel BD (dev local) | `ssh -N -L 55433:127.0.0.1:5432 maraya` |
