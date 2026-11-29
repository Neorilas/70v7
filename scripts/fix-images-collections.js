#!/usr/bin/env node
/**
 * Corrección de imágenes de colecciones y asignación de producto.
 *
 * Problemas detectados:
 * 1. Colección "Día de la Madre" tiene thumbnail de producto Altar de Acero
 * 2. Colección "Camisetas" tiene thumbnail de producto 70v7
 * 3. "Camiseta exclusiva Altar de Acero" sin colección asignada
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('\n🔧 Corrección de colecciones e imágenes\n');

  // 1. Día de la Madre: thumbnail apuntaba a camiseta-cuando-el-mar-se-abrio (Altar de Acero)
  await prisma.collection.update({
    where: { slug: 'dia-de-la-madre' },
    data: { imageUrl: '/images/productos/camiseta-mama-gracias-a-dios/mama1.jpg' }
  });
  console.log('✅ Día de la Madre: thumbnail corregido → mama1.jpg');

  // 2. Camisetas: thumbnail apuntaba a camiseta-70v7-fuego (colección 70v7)
  await prisma.collection.update({
    where: { slug: 'camisetas' },
    data: { imageUrl: '/images/productos/camiseta-salmo-27/Modelo-1.2-1-scaled.jpg' }
  });
  console.log('✅ Camisetas: thumbnail corregido → Salmo 27');

  // 3. Exclusiva Altar de Acero: sin colección asignada
  const altarCol = await prisma.collection.findUnique({ where: { slug: 'altar-de-acero' } });
  if (altarCol) {
    await prisma.product.update({
      where: { slug: 'camiseta-exclusiva-altar-de-acero' },
      data: { collectionId: altarCol.id }
    });
    console.log('✅ Exclusiva Altar de Acero: asignada a colección Altar de Acero');
  }

  // Mostrar estado final
  console.log('\n=== Estado final ===');
  const cols = await prisma.collection.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { sortOrder: 'asc' }
  });
  for (const c of cols) {
    console.log(`  ${c.name} | img: ${c.imageUrl} | productos: ${c._count.products}`);
  }

  console.log('\n✅ Corrección completada\n');
}

main()
  .catch(err => { console.error('❌ Error:', err); process.exit(1); })
  .finally(() => prisma.$disconnect());
