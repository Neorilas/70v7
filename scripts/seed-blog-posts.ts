import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const REJECTED_SLUGS = [
  "hasta-70-veces-7-significado-marca",
  "goku-figura-cristofora",
  "5-santos-personajes-anime",
  "moda-catolica-jovenes-vestir-fe",
  "arte-del-perdon-70x7-ensenanza",
]

interface SeedPost {
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string
  seoTitle: string
  seoDescription: string
  coverImage: string
}

const posts: SeedPost[] = [
  {
    title: "Guía de tallas: cómo elegir tu camiseta 70v7 perfecta",
    slug: "guia-de-tallas-camiseta-70v7",
    excerpt: "¿Oversized o fitted? ¿Qué talla pido si estoy entre dos? Todo lo que necesitas saber para acertar con tu camiseta 70v7 a la primera.",
    tags: "guía, tallas, camisetas, compras",
    seoTitle: "Guía de tallas camisetas 70v7: cómo elegir la tuya",
    seoDescription: "Guía completa de tallas 70v7: medidas, cómo medirse, consejos para elegir entre oversized y fitted. Acierta a la primera.",
    coverImage: "/images/blog/guia-de-tallas-camiseta-70v7.jpg",
    content: `<h2>Antes de nada: cómo medirse</h2>

<p>Para elegir bien necesitas dos medidas. No hace falta ser modista, solo una cinta métrica (o un cordel y una regla).</p>

<p><strong>Pecho:</strong> Rodea tu pecho por la parte más ancha, pasando la cinta por debajo de las axilas. No aprietes. La cinta debe quedar paralela al suelo.</p>

<p><strong>Largo:</strong> Desde el punto más alto del hombro (donde empieza la costura) hasta el bajo de la camiseta donde quieres que llegue.</p>

<h2>Tabla de medidas 70v7</h2>

<p>Nuestras camisetas son unisex con corte relajado. Estas son las medidas de la prenda en plano (no del cuerpo):</p>

<p><strong>S:</strong> Pecho 50 cm · Largo 70 cm<br />
<strong>M:</strong> Pecho 53 cm · Largo 72 cm<br />
<strong>L:</strong> Pecho 56 cm · Largo 74 cm<br />
<strong>XL:</strong> Pecho 59 cm · Largo 76 cm<br />
<strong>XXL:</strong> Pecho 62 cm · Largo 78 cm</p>

<p><em>Nota: Las medidas pueden variar ±1-2 cm según la prenda.</em></p>

<h2>¿Cómo usar la tabla?</h2>

<p>Coge tu camiseta favorita — la que mejor te queda — y mídela en plano. Compara esas medidas con nuestra tabla. No midas tu cuerpo y busques la misma medida en la tabla, porque la camiseta necesita holgura para ser cómoda.</p>

<h2>¿Oversized o fitted?</h2>

<p>Nuestras camisetas ya tienen un corte ligeramente holgado. Si te gustan:</p>

<p><strong>Fitted (ajustado):</strong> Pide tu talla habitual. La camiseta quedará cómoda pero definiendo la silueta.</p>

<p><strong>Oversized (holgado):</strong> Sube una talla. Conseguirás ese look más relajado y streetwear que tan bien queda con nuestros diseños.</p>

<p><strong>Muy oversized:</strong> Sube dos tallas. Ideal para usar como parte de un layering o si simplemente te gusta el rollo extra ancho.</p>

<h2>¿Y si estoy entre dos tallas?</h2>

<p>Si tus medidas caen justo entre dos tallas, nuestra recomendación es subir. Es mejor tener un poco de holgura extra que quedarte corto. Además, el algodón puede encoger ligeramente en los primeros lavados (aunque nuestras camisetas están pre-encogidas para minimizar esto).</p>

<h2>Consejos según tu tipo de cuerpo</h2>

<p><strong>Si eres alto/a y delgado/a:</strong> Prioriza la medida del largo. Puede que necesites una talla más de la que te correspondería por pecho para que la camiseta no se te quede corta.</p>

<p><strong>Si eres más ancho/a de hombros:</strong> Fíjate en la medida del pecho. Si tu pecho mide más de lo que indica tu talla habitual, sube una talla.</p>

<p><strong>Si buscas comodidad ante todo:</strong> Sube una talla. Siempre. No te vas a arrepentir.</p>

<h2>¿Dudas? Escríbenos</h2>

<p>Si después de leer esta guía sigues sin estar seguro, escríbenos por WhatsApp o email con tu altura, peso y la talla que sueles usar en otras marcas. Te recomendamos la talla perfecta en menos de 24 horas.</p>

<p>Y recuerda: en 70v7 los cambios de talla son gratuitos. Si te equivocas, lo arreglamos sin coste.</p>`,
  },
  {
    title: "Cómo cuidar tu camiseta serigrafiada para que dure años",
    slug: "cuidar-camiseta-serigrafiada-durabilidad",
    excerpt: "Tu camiseta 70v7 está hecha para durar, pero necesita un mínimo de cariño. Guía rápida de lavado, secado y almacenamiento para que el diseño se mantenga como el primer día.",
    tags: "cuidados, camisetas, guía práctica, serigrafía",
    seoTitle: "Cómo cuidar tu camiseta serigrafiada | Guía 70v7",
    seoDescription: "Guía práctica para cuidar camisetas serigrafiadas: lavado, secado, planchado y almacenamiento. Que tu camiseta 70v7 dure años.",
    coverImage: "/images/blog/cuidar-camiseta-serigrafiada-durabilidad.jpg",
    content: `<h2>La serigrafía: qué es y por qué importa</h2>

<p>Nuestras camisetas están serigrafiadas, que es la técnica de impresión más duradera para textil. La tinta se deposita directamente sobre la fibra del tejido, no se queda en la superficie como en la impresión digital. Esto significa que, con un cuidado básico, el diseño puede durar tanto como la propia camiseta.</p>

<p>Pero «con un cuidado básico» es la clave. No hace falta ser obsesivo, pero sí seguir unas pautas sencillas.</p>

<h2>Lavado: las reglas de oro</h2>

<p><strong>Siempre del revés.</strong> Dale la vuelta a la camiseta antes de meterla en la lavadora. El diseño queda protegido del roce con otras prendas y del tambor.</p>

<p><strong>Agua fría o templada.</strong> Máximo 30°C. El agua caliente es el enemigo número uno de la serigrafía (y del algodón en general: encoge). Un lavado en frío limpia igual de bien para uso normal.</p>

<p><strong>Ciclo suave.</strong> Si tu lavadora tiene opción de centrifugado suave, úsala. Menos agresividad mecánica = más vida para la tinta.</p>

<p><strong>Detergente suave, sin lejía.</strong> Nunca uses lejía ni detergentes con blanqueadores ópticos. Un detergente líquido suave es perfecto. Si puedes, evita el suavizante — deja un residuo que con el tiempo puede afectar la adherencia de la tinta.</p>

<p><strong>No la dejes húmeda en la lavadora.</strong> Sácala en cuanto termine el ciclo. La humedad prolongada puede hacer que los colores migren.</p>

<h2>Secado: paciencia</h2>

<p><strong>Nunca secadora.</strong> El calor intenso de la secadora es devastador para la serigrafía. Puede cuartear la tinta y encoger el algodón. Es la forma más rápida de arruinar una camiseta.</p>

<p><strong>Tendido a la sombra.</strong> Tiéndela del revés (sí, siempre del revés) a la sombra. El sol directo puede decolorar tanto la tinta como el tejido con el tiempo.</p>

<p><strong>En horizontal si puedes.</strong> Lo ideal es secar las camisetas en horizontal sobre un tendedero plano o una toalla. Así no se deforman por el peso del agua.</p>

<h2>Planchado: con cabeza</h2>

<p><strong>Del revés, siempre.</strong> Si necesitas planchar la camiseta, dale la vuelta y plancha por el lado interior. Nunca pongas la plancha directamente sobre el diseño.</p>

<p><strong>Temperatura media-baja.</strong> El algodón aguanta calor, pero la tinta no tanto. Una temperatura media es suficiente para quitar arrugas sin dañar la serigrafía.</p>

<p><strong>Sin vapor sobre el diseño.</strong> Si usas vapor, que sea por el reverso. El vapor directo sobre la tinta puede ablandarla.</p>

<p><strong>Alternativa: la ducha.</strong> Si la camiseta tiene arrugas leves, cuélgala en el baño mientras te duchas. El vapor suave las elimina sin plancha.</p>

<h2>Almacenamiento: orden y sentido común</h2>

<p><strong>Doblada, no colgada.</strong> Las camisetas de algodón pesado se deforman por los hombros si las cuelgas mucho tiempo. Mejor dobladas.</p>

<p><strong>Lugar seco.</strong> La humedad puede provocar moho y olores. Un armario o cajón normal está bien.</p>

<p><strong>No apiles demasiado.</strong> Si tienes muchas camisetas y apilas quince, las de abajo van a tener marcas de pliegue permanentes. Rota la pila de vez en cuando.</p>

<h2>Resumen rápido</h2>

<p>Del revés + agua fría + sin secadora + sombra + plancha por dentro = camiseta como nueva durante años. No es ciencia espacial, es sentido común. Y tu camiseta 70v7 te lo agradecerá con muchos años de buen servicio.</p>`,
  },
  {
    title: "Regalos católicos originales que no son otro rosario",
    slug: "regalos-catolicos-originales",
    excerpt: "¿Bautizo, confirmación o Navidad a la vista? Ideas de regalos católicos que sorprenden de verdad, sin caer en lo previsible. Spoiler: hay camisetas.",
    tags: "regalos, fe, ideas, bautizo, confirmación, Navidad",
    seoTitle: "Regalos católicos originales: ideas que sorprenden",
    seoDescription: "Ideas de regalos católicos originales para bautizo, confirmación y Navidad. Propuestas creativas que van más allá del rosario y la estampa.",
    coverImage: "/images/blog/regalos-catolicos-originales.jpg",
    content: `<h2>El problema del regalo católico</h2>

<p>Todos hemos estado ahí. Se acerca un bautizo, una confirmación, una primera comunión o las Navidades. Quieres regalar algo con sentido, algo que conecte con la fe... y acabas en la tienda de artículos religiosos eligiendo entre un rosario, una estampa o una Biblia con letras doradas que nadie va a leer.</p>

<p>No tiene nada de malo regalar un rosario. Es un objeto hermoso y lleno de significado. Pero si la persona ya tiene seis, quizá sea hora de pensar diferente.</p>

<h2>1. Ropa con mensaje real</h2>

<p>Una camiseta con un diseño que mezcle fe y cultura pop es un regalo que la persona va a usar de verdad. No va a guardarlo en un cajón: va a ponérselo, va a salir a la calle con él, y cada vez que alguien le pregunte «¿qué significa tu camiseta?», tendrá una conversación sobre la fe.</p>

<p>En <a href="/tienda">nuestra tienda</a> tienes diseños que van desde lo explícitamente católico hasta lo sutil. Para el amigo que lleva la fe en la manga (literalmente) o para el que prefiere un mensaje que solo los que saben reconocerán.</p>

<h2>2. Libros que no sean «otro libro de oraciones»</h2>

<p>Hay libros católicos increíbles que no parecen libros católicos:</p>

<p><strong>«Mero Cristianismo» de C.S. Lewis</strong> — El caso más lúcido jamás escrito a favor de la fe cristiana. Lewis era un ateo convertido y escribe como alguien que entiende las dudas porque las tuvo todas.</p>

<p><strong>«El Señor de los Anillos» de Tolkien</strong> — Sí, es una novela de fantasía. Y también es una de las obras católicas más profundas del siglo XX. Tolkien era católico devoto y su fe impregna cada página, aunque nunca mencione a Dios.</p>

<p><strong>«Rediscover the Saints» de Matthew Kelly</strong> — Santos presentados como lo que fueron: personas reales con problemas reales que hicieron cosas extraordinarias. Lejos de las hagiografías aburridas.</p>

<h2>3. Arte religioso contemporáneo</h2>

<p>Hay artistas católicos haciendo cosas increíbles: láminas, prints, ilustraciones de santos con estilos que van desde el minimalismo hasta el manga. Un cuadro bien elegido es un regalo que decora, inspira y dura para siempre.</p>

<p>Busca artistas en Instagram con hashtags como #catholicart o #saintart. Te sorprenderá la calidad y variedad.</p>

<h2>4. Experiencias, no cosas</h2>

<p><strong>Una peregrinación:</strong> No hace falta ir a Roma (aunque mola). Hay caminos y santuarios cercanos que pueden convertir un fin de semana en una experiencia transformadora.</p>

<p><strong>Un retiro:</strong> Regalar un retiro de silencio o un fin de semana de Ejercicios Espirituales es regalar tiempo con Dios. Es uno de los regalos más valiosos que puedes hacer.</p>

<p><strong>Una cena con conversación:</strong> Organiza una cena temática donde cada invitado traiga una pregunta sobre la fe. Sin agenda, sin presión. Solo amigos, buena comida y preguntas honestas.</p>

<h2>5. Suscripciones con sustancia</h2>

<p><strong>Hallow:</strong> La app de oración guiada que está revolucionando la forma en que los jóvenes rezan. Una suscripción anual es un regalo que da durante 365 días.</p>

<p><strong>Magnificat:</strong> La publicación mensual con las lecturas del día, reflexiones y oraciones. En formato papel o digital.</p>

<h2>6. Para los pequeños: creatividad católica</h2>

<p>Para bautizos y comuniones de niños:</p>

<p><strong>Biblias ilustradas de calidad.</strong> No las cutres con dibujos genéricos. Hay ediciones con ilustraciones hermosas que los niños querrán leer de verdad.</p>

<p><strong>Figuras y muñecos de santos.</strong> Hay marcas que hacen figuras de santos en estilo chibi/cute que encantan a los niños. San Jorge con su dragoncito, Santa Teresa con sus libros...</p>

<p><strong>Kits de arte religioso.</strong> Acuarelas para pintar iconos, sets de caligrafía para copiar versículos, cuadernos de ilustración con plantillas de santos.</p>

<h2>El regalo perfecto tiene tres ingredientes</h2>

<p>Sea lo que sea que elijas, el mejor regalo católico cumple tres condiciones: es <strong>personal</strong> (lo has elegido pensando en esa persona concreta), tiene <strong>calidad</strong> (no es lo primero que encontraste en Amazon) y lleva un <strong>mensaje real</strong> (no un cliché vacío).</p>

<p>Y si después de leer todo esto sigues sin saber qué regalar: una <a href="/tienda">camiseta 70v7</a> siempre acierta. Lo decimos con total objetividad, claro.</p>`,
  },
]

async function main() {
  console.log("Sembrando posts del blog 70v7 (solo artículos aprobados)...")

  // Eliminar artículos descartados si existían
  const deleted = await prisma.blogPost.deleteMany({
    where: { slug: { in: REJECTED_SLUGS } },
  })
  if (deleted.count > 0) {
    console.log(`  🗑 Eliminados ${deleted.count} artículos descartados`)
  }

  const now = new Date()

  for (let i = 0; i < posts.length; i++) {
    const post = posts[i]
    const daysAgo = (posts.length - i) * 4
    const publishedAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)

    const existing = await prisma.blogPost.findUnique({ where: { slug: post.slug } })
    if (existing) {
      console.log(`  ⏭ "${post.title}" ya existe, saltando`)
      continue
    }

    await prisma.blogPost.create({
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        tags: post.tags,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        published: true,
        publishedAt,
      },
    })

    console.log(`  ✓ "${post.title}" — ${publishedAt.toLocaleDateString("es-ES")}`)
  }

  console.log("¡Listo! Posts sembrados.")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
