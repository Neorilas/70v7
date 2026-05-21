#!/usr/bin/env node
/**
 * 70v7 — Descargador de imágenes desde WooCommerce
 * 
 * USO:
 *   node download-woo-images.js
 * 
 * Requiere:
 *   npm install axios cheerio fs-extra p-limit
 * 
 * Exporta las imágenes de productos + logos + assets del sitio actual.
 * Las guarda en ./images/<categoria>/<nombre-archivo>
 */

const axios    = require('axios');
const cheerio  = require('cheerio');
const fs       = require('fs-extra');
const path     = require('path');
const pLimit   = require('p-limit');
const https    = require('https');

// ─── CONFIGURACIÓN ────────────────────────────────────────────────────────────
const BASE_URL      = 'https://70v7.es';
const OUTPUT_DIR    = './images';
const CONCURRENCY   = 3;   // Descargas paralelas (no saturar el servidor)
const DELAY_MS      = 500; // Pausa entre peticiones (ms)

// URLs de WooCommerce a rastrear
const SHOP_PAGES = [
  '/shop/',
  '/tienda/',
  '/categoria-producto/oversize/',
  '/categoria-producto/70v7/',
  '/categoria-producto/dragon-ball/',
  '/categoria-producto/leonxiv/',
  '/categoria-producto/dia-de-la-madre/',
  '/altar-de-acero-ft-70v7/',
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const sanitizeFilename = (url) => {
  const u = new URL(url);
  return u.pathname.split('/').filter(Boolean).pop()
    || `image_${Date.now()}.jpg`;
};

const getCategoryFromUrl = (url) => {
  if (url.includes('/uploads/')) {
    const parts = url.split('/uploads/')[1].split('/');
    if (parts.length >= 2) return parts.slice(0, -1).join('/'); // año/mes
    return 'misc';
  }
  return 'misc';
};

let downloadedUrls = new Set();
let failedUrls     = [];

async function downloadImage(url, subdir) {
  if (downloadedUrls.has(url)) return;
  downloadedUrls.add(url);

  const filename = sanitizeFilename(url);
  const outPath  = path.join(OUTPUT_DIR, subdir, filename);

  await fs.ensureDir(path.join(OUTPUT_DIR, subdir));

  if (await fs.pathExists(outPath)) {
    console.log(`  ⏭  Ya existe: ${filename}`);
    return;
  }

  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 15000,
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      headers: { 'User-Agent': 'Mozilla/5.0 (migration-script)' },
    });

    await fs.writeFile(outPath, response.data);
    console.log(`  ✅  ${subdir}/${filename} (${Math.round(response.data.length / 1024)} KB)`);
  } catch (err) {
    console.error(`  ❌  Error descargando ${url}: ${err.message}`);
    failedUrls.push(url);
  }

  await sleep(DELAY_MS);
}

async function fetchProductLinks(pageUrl) {
  try {
    const res = await axios.get(BASE_URL + pageUrl, {
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      headers: { 'User-Agent': 'Mozilla/5.0 (migration-script)' },
    });
    const $     = cheerio.load(res.data);
    const links = [];

    // Links a páginas de producto individuales
    $('a[href*="/tienda/"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href && !links.includes(href) && !href.includes('?')) links.push(href);
    });

    return [...new Set(links)];
  } catch (err) {
    console.error(`Error cargando ${pageUrl}: ${err.message}`);
    return [];
  }
}

async function scrapeProductImages(productUrl) {
  try {
    const res = await axios.get(productUrl, {
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      headers: { 'User-Agent': 'Mozilla/5.0 (migration-script)' },
    });
    const $ = cheerio.load(res.data);

    const images = [];

    // Galería de WooCommerce
    $('figure.woocommerce-product-gallery__image img, .woocommerce-product-gallery img').each((_, el) => {
      const src = $(el).attr('data-large_image') || $(el).attr('data-src') || $(el).attr('src');
      if (src && src.includes('wp-content')) images.push(src);
    });

    // Imágenes genéricas de producto como fallback
    $('img').each((_, el) => {
      const src = $(el).attr('src') || '';
      if (src.includes('wp-content/uploads') && !src.includes('-150x') && !src.includes('-300x')) {
        if (!images.includes(src)) images.push(src);
      }
    });

    return [...new Set(images)];
  } catch (err) {
    console.error(`Error scrapeando producto ${productUrl}: ${err.message}`);
    return [];
  }
}

async function scrapePageImages(pageUrl) {
  try {
    const res = await axios.get(BASE_URL + pageUrl, {
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      headers: { 'User-Agent': 'Mozilla/5.0 (migration-script)' },
    });
    const $ = cheerio.load(res.data);
    const images = [];

    $('img').each((_, el) => {
      const src = $(el).attr('src') || $(el).attr('data-src') || '';
      if (src.includes('wp-content/uploads') && !src.includes('-150x') && !src.includes('-300x')) {
        const absolute = src.startsWith('http') ? src : BASE_URL + src;
        if (!images.includes(absolute)) images.push(absolute);
      }
    });

    return [...new Set(images)];
  } catch (err) {
    console.error(`Error en página ${pageUrl}: ${err.message}`);
    return [];
  }
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🚀 70v7 — Descargador de imágenes WooCommerce\n');
  console.log(`📁 Destino: ${path.resolve(OUTPUT_DIR)}\n`);

  await fs.ensureDir(OUTPUT_DIR);

  // 1. Descargar logo y assets del home
  console.log('📌 [1/3] Assets del home y logo...');
  const homeImages = await scrapePageImages('/');
  const limit = pLimit(CONCURRENCY);

  for (const img of homeImages) {
    const cat = getCategoryFromUrl(img);
    await limit(() => downloadImage(img, cat.includes('logo') || img.includes('Logo') ? 'logo' : 'home'));
  }

  // 2. Recorrer todas las páginas de colección para encontrar productos
  console.log('\n📌 [2/3] Buscando productos en colecciones...');
  let allProductLinks = [];

  for (const page of SHOP_PAGES) {
    console.log(`  🔍 Rastreando ${page}...`);
    const links = await fetchProductLinks(page);
    console.log(`     → ${links.length} productos encontrados`);
    allProductLinks.push(...links);
    await sleep(500);
  }

  allProductLinks = [...new Set(allProductLinks)];
  console.log(`\n  Total de productos únicos: ${allProductLinks.length}\n`);

  // 3. Descargar imágenes de cada producto
  console.log('📌 [3/3] Descargando imágenes de productos...');

  for (const productUrl of allProductLinks) {
    const slug = productUrl.split('/').filter(Boolean).pop() || 'unknown';
    console.log(`\n  📦 Producto: ${slug}`);

    const images = await scrapeProductImages(productUrl);
    console.log(`     ${images.length} imágenes encontradas`);

    for (const img of images) {
      await limit(() => downloadImage(img, `productos/${slug}`));
    }
  }

  // ─── RESUMEN ────────────────────────────────────────────────────────────────
  console.log('\n────────────────────────────────────────────');
  console.log(`✅ Descarga completada`);
  console.log(`   Imágenes descargadas: ${downloadedUrls.size}`);
  console.log(`   Errores: ${failedUrls.length}`);

  if (failedUrls.length > 0) {
    const failedLog = path.join(OUTPUT_DIR, 'failed-downloads.txt');
    await fs.writeFile(failedLog, failedUrls.join('\n'));
    console.log(`   ⚠️  URLs fallidas guardadas en: ${failedLog}`);
  }

  // Generar mapeo URL → ruta local (útil para la migración de datos)
  const mapping = {};
  for (const url of downloadedUrls) {
    const slug = url.split('/').filter(Boolean).pop();
    mapping[url] = slug;
  }
  await fs.writeJson(path.join(OUTPUT_DIR, 'url-mapping.json'), mapping, { spaces: 2 });
  console.log(`\n   📝 Mapeo guardado en: ${OUTPUT_DIR}/url-mapping.json`);
  console.log('────────────────────────────────────────────\n');
}

main().catch(console.error);
