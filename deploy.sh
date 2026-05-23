#!/bin/bash
set -e
cd /var/www/70v7
echo "Pulling latest code..."
git pull origin main
echo "Installing dependencies..."
npm ci --production=false
echo "Generating Prisma client..."
npx prisma generate
echo "Building..."
npm run build
echo "Restarting PM2..."
pm2 restart 70v7 || pm2 start ecosystem.config.js --only 70v7
echo "Production deployed successfully at https://70v7.es"
