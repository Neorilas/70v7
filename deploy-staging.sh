#!/bin/bash
set -e
cd /var/www/70v7-staging
echo "Pulling latest code..."
git pull origin main
echo "Installing dependencies..."
npm ci --production=false
echo "Generating Prisma client..."
npx prisma generate
echo "Building..."
npm run build
echo "Restarting PM2..."
pm2 restart 70v7-staging || pm2 start ecosystem.config.js --only 70v7-staging
echo "Staging deployed successfully at https://prueba.70v7.es"
