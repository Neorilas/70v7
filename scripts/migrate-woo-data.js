#!/usr/bin/env node
/**
 * 70v7 — Migración de datos WooCommerce → Prisma/MySQL
 *
 * USO (desde la raíz del proyecto):
 *   node scripts/migrate-woo-data.js
 *
 * Requiere:
 *   - Base de datos MySQL configurada en .env (DATABASE_URL)
 *   - npx prisma generate (cliente generado)
 *   - Imágenes descargadas en scripts/images/ (vía download-woo-images.js)
 *   - CSV en .data/woo-products.csv
 */

const { parse } = require('csv-parse/sync');
const slugify = require('slugify');
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const https = require('https');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ─── CONFIG ─────────────────────────────────────────────────────────────────────
const CSV_PATH = path.resolve(__dirname, '..', '.data', 'woo-products.csv');
const IMAGES_SRC = path.resolve(__dirname, 'images', 'productos');
const IMAGES_DEST = path.resolve(__dirname, '..', 'public', 'images', 'productos');
const DELAY_MS = 300;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── HELPERS ────────────────────────────────────────────────────────────────────

function makeSlug(name) {
  return slugify(name, {
    lower: true,
    strict: true,
    locale: 'es',
    remove: /[*+~.()'"!:@¿?¡]/g,
  });
}

function stripHtml(html) {
  if (!html) return null;
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || null;
}

function parsePrice(str) {
  if (!str || str.trim() === '') return null;
  const cleaned = str.trim().replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function extractFilename(url) {
  try {
    const u = new URL(url.trim());
    return u.pathname.split('/').filter(Boolean).pop();
  } catch {
    return url.trim().split('/').filter(Boolean).pop();
  }
}

function isThumb(filename) {
  return /-\d+x\d+\./.test(filename);
}

function parseParentId(superiorField) {
  if (!superiorField) return null;
  const match = superiorField.match(/id:(\d+)/);
  if (match) return parseInt(match[1], 10);
  const num = parseInt(superiorField, 10);
  return isNaN(num) ? null : num;
}

// Pick the most specific collection from a comma-separated WC categories string
const COLLECTION_PRIORITY = [
  'Altar de Acero',
  'LeonXIV',
  'Dragon Ball',
  'OverSize',
  'San Valentín',
  'Día de la Madre',
  '70v7',
  'Camisetas',
];

function pickCategory(categoriesStr) {
  if (!categoriesStr) return null;
  const cats = categoriesStr.split(',').map((c) => c.trim());
  // Flatten subcategories (e.g., "70v7 > Hombre" → "70v7")
  const normalized = cats.map((c) => c.split('>')[0].trim());
  for (const prio of COLLECTION_PRIORITY) {
    if (normalized.includes(prio)) return prio;
  }
  const first = normalized[0];
  if (first === 'Sin categorizar') return null;
  return first || null;
}

// ─── BUILD IMAGE INDEX ──────────────────────────────────────────────────────────

async function buildImageIndex() {
  const index = new Map(); // filename → absolute path (full-size only)
  if (!(await fs.pathExists(IMAGES_SRC))) return index;

  const dirs = await fs.readdir(IMAGES_SRC);
  for (const dir of dirs) {
    const dirPath = path.join(IMAGES_SRC, dir);
    const stat = await fs.stat(dirPath);
    if (!stat.isDirectory()) continue;

    const files = await fs.readdir(dirPath);
    for (const file of files) {
      if (!isThumb(file)) {
        index.set(file, path.join(dirPath, file));
      }
    }
  }
  return index;
}

async function downloadImage(url, destPath) {
  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 15000,
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      headers: { 'User-Agent': 'Mozilla/5.0 (migration-script)' },
    });
    await fs.writeFile(destPath, response.data);
    return true;
  } catch (err) {
    console.error(`  ⚠  No se pudo descargar ${url}: ${err.message}`);
    return false;
  }
}

// ─── MAIN ───────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🚀 70v7 — Migración de datos WooCommerce\n');

  // 1. Read & parse CSV
  console.log('📋 Leyendo CSV...');
  const csvContent = await fs.readFile(CSV_PATH, 'utf-8');
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_column_count: true,
  });
  console.log(`   ${records.length} filas leídas\n`);

  // 2. Separate parents and variations
  const parents = [];
  const variations = [];

  for (const row of records) {
    const tipo = row['Tipo'];
    const publicado = row['Publicado'];

    if (tipo === 'variable' && publicado === '1') {
      parents.push(row);
    } else if (tipo === 'simple' && publicado === '1') {
      parents.push(row);
    } else if (tipo === 'variation' && publicado === '1') {
      variations.push(row);
    }
  }

  console.log(`   📦 ${parents.length} productos padre`);
  console.log(`   🔧 ${variations.length} variantes\n`);

  // 3. Build image index
  console.log('🖼  Indexando imágenes descargadas...');
  const imageIndex = await buildImageIndex();
  console.log(`   ${imageIndex.size} archivos indexados\n`);

  // 4. Extract unique categories → create Collections
  console.log('📁 Creando colecciones...');
  const categorySet = new Set();
  for (const p of parents) {
    const cat = pickCategory(p['Categorías']);
    if (cat) categorySet.add(cat);
  }

  const collectionMap = new Map(); // category name → DB collection

  const collectionDefs = [
    { name: 'Camisetas', desc: 'Camisetas de algodón con diseños cristianos' },
    { name: 'LeonXIV', desc: 'Colección Papa León XIV' },
    { name: 'Dragon Ball', desc: 'Colección Dragon Ball' },
    { name: 'OverSize', desc: 'Camisetas estilo Oversize' },
    { name: 'San Valentín', desc: 'Colección San Valentín' },
    { name: 'Día de la Madre', desc: 'Colección Día de la Madre' },
    { name: '70v7', desc: 'Colección 70v7' },
    { name: 'Altar de Acero', desc: 'Colección Altar de Acero ft. 70v7' },
  ];

  let sortOrder = 0;
  for (const def of collectionDefs) {
    if (!categorySet.has(def.name)) continue;
    const slug = makeSlug(def.name);
    const collection = await prisma.collection.upsert({
      where: { slug },
      create: {
        slug,
        name: def.name,
        description: def.desc,
        active: true,
        sortOrder: sortOrder++,
      },
      update: { name: def.name, description: def.desc },
    });
    collectionMap.set(def.name, collection);
    console.log(`   ✅ ${def.name} (id: ${collection.id})`);
  }
  console.log('');

  // 5. Create products + images + variants
  console.log('📦 Creando productos...\n');
  await fs.ensureDir(IMAGES_DEST);

  const parentIdToProduct = new Map(); // WC parent ID → Prisma product
  const parentSkuToId = new Map(); // WC parent SKU → WC parent ID (fallback lookup)

  // Build SKU→ID map for parents that have a SKU
  for (const p of parents) {
    const sku = p['SKU'];
    if (sku) parentSkuToId.set(sku, parseInt(p['ID'], 10));
  }

  // Helper to find child variations for a parent (by ID or SKU)
  function findChildVariations(wcId, parentSku) {
    return variations.filter((v) => {
      const superiorVal = v['Superior'];
      const parsedId = parseParentId(superiorVal);
      if (parsedId === wcId) return true;
      // Fallback: superior value matches parent SKU
      if (parentSku && superiorVal === parentSku) return true;
      return false;
    });
  }

  for (const row of parents) {
    const wcId = parseInt(row['ID'], 10);
    const name = row['Nombre'];
    const slug = makeSlug(name);
    const shortDesc = stripHtml(row['Descripción corta']);
    const description = stripHtml(row['Descripción']);
    const isFeatured = row['¿Está destacado?'] === '1';
    const categoryName = pickCategory(row['Categorías']);
    const collection = categoryName ? collectionMap.get(categoryName) : null;

    // Price: get from first variation, or from the parent row itself
    const parentSku = row['SKU'] || null;
    const childVariations = findChildVariations(wcId, parentSku);
    let price = null;
    let comparePrice = null;

    if (childVariations.length > 0) {
      const firstChild = childVariations[0];
      const salePrice = parsePrice(firstChild['Precio rebajado']);
      const regularPrice = parsePrice(firstChild['Precio normal']);
      if (salePrice && regularPrice) {
        price = salePrice;
        comparePrice = regularPrice;
      } else {
        price = salePrice || regularPrice || 0;
      }
    } else {
      // Simple product
      const salePrice = parsePrice(row['Precio rebajado']);
      const regularPrice = parsePrice(row['Precio normal']);
      if (salePrice && regularPrice) {
        price = salePrice;
        comparePrice = regularPrice;
      } else {
        price = salePrice || regularPrice || 0;
      }
    }

    const sku = row['SKU'] || null;

    // Upsert product
    const product = await prisma.product.upsert({
      where: { slug },
      create: {
        slug,
        name,
        description,
        shortDesc,
        price,
        comparePrice,
        sku,
        collectionId: collection?.id || null,
        isFeatured,
        active: true,
        sortOrder: 0,
      },
      update: {
        name,
        description,
        shortDesc,
        price,
        comparePrice,
        sku,
        collectionId: collection?.id || null,
        isFeatured,
      },
    });

    parentIdToProduct.set(wcId, product);
    console.log(`  📦 ${name} → ${slug} (id: ${product.id}, ${price}€)`);

    // Process images
    const imagesStr = row['Imágenes'];
    if (imagesStr) {
      const imageUrls = imagesStr
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean);

      // Deduplicate by filename
      const seen = new Set();
      const uniqueUrls = [];
      for (const url of imageUrls) {
        const fn = extractFilename(url);
        if (!seen.has(fn) && !isThumb(fn)) {
          seen.add(fn);
          uniqueUrls.push(url);
        }
      }

      // Delete existing images for this product (in case of re-run)
      await prisma.productImage.deleteMany({ where: { productId: product.id } });

      const productImgDir = path.join(IMAGES_DEST, slug);
      await fs.ensureDir(productImgDir);

      let imgPosition = 0;
      for (const url of uniqueUrls) {
        const filename = extractFilename(url);
        const destFile = path.join(productImgDir, filename);
        let copied = false;

        // Try local index first
        if (imageIndex.has(filename)) {
          const srcFile = imageIndex.get(filename);
          if (!(await fs.pathExists(destFile))) {
            await fs.copy(srcFile, destFile);
          }
          copied = true;
        } else if (!(await fs.pathExists(destFile))) {
          // Try downloading
          copied = await downloadImage(url, destFile);
          if (copied) await sleep(DELAY_MS);
        } else {
          copied = true;
        }

        if (copied || (await fs.pathExists(destFile))) {
          await prisma.productImage.create({
            data: {
              productId: product.id,
              url: `/images/productos/${slug}/${filename}`,
              altText: name,
              position: imgPosition,
              isMain: imgPosition === 0,
            },
          });
          imgPosition++;
        }
      }
      console.log(`     🖼  ${imgPosition} imágenes`);
    }

    // Create variants
    if (childVariations.length > 0) {
      // Determine attribute mapping
      const attr1Name = row['Nombre del atributo 1'] || '';
      const attr2Name = row['Nombre del atributo 2'] || '';

      for (const v of childVariations) {
        const varSalePrice = parsePrice(v['Precio rebajado']);
        const varRegularPrice = parsePrice(v['Precio normal']);
        const varPrice = varSalePrice || varRegularPrice;

        let size = null;
        let color = null;
        const varSku = v['SKU'] || null;

        // Map attributes based on parent's attribute names
        const val1 = v['Valor(es) del atributo 1'] || '';
        const val2 = v['Valor(es) del atributo 2'] || '';

        if (attr1Name.toLowerCase().includes('talla')) {
          size = val1 || null;
          if (attr2Name.toLowerCase().includes('color')) color = val2 || null;
          else if (attr2Name.toLowerCase().includes('modelo')) color = val2 || null;
        } else if (attr1Name.toLowerCase().includes('color')) {
          color = val1 || null;
          if (attr2Name.toLowerCase().includes('talla')) size = val2 || null;
        } else if (attr1Name.toLowerCase().includes('modelo')) {
          color = val1 || null;
          if (attr2Name.toLowerCase().includes('talla')) size = val2 || null;
        }

        if (!size && !color) {
          size = val1 || val2 || null;
        }

        const position = parseInt(v['Posición'], 10) || 0;

        try {
          await prisma.productVariant.upsert({
            where: {
              productId_size_color: {
                productId: product.id,
                size: size || '',
                color: color || '',
              },
            },
            create: {
              productId: product.id,
              size: size || '',
              color: color || '',
              sku: varSku,
              stock: 10,
              active: true,
            },
            update: {
              sku: varSku,
              stock: 10,
            },
          });
        } catch (err) {
          console.error(`     ⚠  Error variante ${v['Nombre']}: ${err.message}`);
        }
      }
      console.log(`     🔧 ${childVariations.length} variantes`);
    } else if (row['Tipo'] === 'simple') {
      // Simple product: create a single default variant
      try {
        await prisma.productVariant.upsert({
          where: {
            productId_size_color: {
              productId: product.id,
              size: '',
              color: '',
            },
          },
          create: {
            productId: product.id,
            size: '',
            color: '',
            sku: sku,
            stock: 10,
            active: true,
          },
          update: { stock: 10 },
        });
        console.log('     🔧 1 variante (simple)');
      } catch (err) {
        console.error(`     ⚠  Error variante simple: ${err.message}`);
      }
    }

    console.log('');
  }

  // ─── SUMMARY ────────────────────────────────────────────────────────────────
  const totalProducts = await prisma.product.count();
  const totalVariants = await prisma.productVariant.count();
  const totalImages = await prisma.productImage.count();
  const totalCollections = await prisma.collection.count();

  console.log('────────────────────────────────────────────');
  console.log('✅ Migración completada');
  console.log(`   📁 Colecciones: ${totalCollections}`);
  console.log(`   📦 Productos:   ${totalProducts}`);
  console.log(`   🔧 Variantes:   ${totalVariants}`);
  console.log(`   🖼  Imágenes:    ${totalImages}`);
  console.log('────────────────────────────────────────────\n');
}

main()
  .catch((err) => {
    console.error('❌ Error fatal:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
