#!/bin/bash
# Deploy 70v7 en Hetzner (Docker + Caddy compartido)
# Uso: ssh maraya 'bash -s' < deploy.sh
#   o: cd /var/www/70v7 && bash deploy.sh
set -euo pipefail

DEPLOY_DIR="${DEPLOY_DIR:-/var/www/70v7}"
cd "$DEPLOY_DIR"

echo "=== 70v7 deploy ==="

# Comprobar RAM disponible (mínimo 1200 MB para el build)
MEM_AVAIL=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
echo "RAM disponible: ${MEM_AVAIL} MB"
if [ "$MEM_AVAIL" -lt 1200 ]; then
  echo "ERROR: menos de 1200 MB libres. Abortando."
  exit 1
fi

# Pull
echo "--- git pull ---"
git pull origin main

# Build imagen (heap limitado por la RAM del servidor)
echo "--- docker build ---"
export DOCKER_BUILDKIT=1
docker compose build --pull

# Parar y recrear solo la app, sin tocar la BD
echo "--- recrear contenedor ---"
docker compose up -d --no-deps --force-recreate app

# Limpiar caché de build (norma del servidor: §2.1 de INFRAESTRUCTURA.md)
echo "--- limpiar caché de build ---"
docker builder prune -f --max-used-space 2GB
docker image prune -f

# Esperar a que el healthcheck pase
echo "--- esperando healthcheck ---"
for i in $(seq 1 20); do
  STATUS=$(docker inspect --format='{{.State.Health.Status}}' 70v7-app 2>/dev/null || echo "starting")
  if [ "$STATUS" = "healthy" ]; then
    echo "Contenedor healthy tras ~$((i * 5))s"
    break
  fi
  if [ "$i" -eq 20 ]; then
    echo "AVISO: healthcheck no pasó en 100s. Comprobar logs:"
    echo "  docker logs 70v7-app --tail 30"
    exit 1
  fi
  sleep 5
done

echo "=== Deploy completado ==="
echo "Comprobar: docker logs 70v7-app --tail 20"
