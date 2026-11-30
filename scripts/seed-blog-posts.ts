import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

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
    title: "Hasta 70 veces 7: el significado detrás de nuestra marca",
    slug: "hasta-70-veces-7-significado-marca",
    excerpt: "¿Por qué una marca de ropa se llama como un versículo de la Biblia? La historia detrás de 70v7, el perdón y la misión de vestir la fe sin complejos.",
    tags: "marca, fe, origen, Mateo 18:22",
    seoTitle: "Hasta 70 veces 7: el significado detrás de nuestra marca",
    seoDescription: "Descubre la historia de 70v7: una marca de ropa católica inspirada en Mateo 18:22 que mezcla fe auténtica con cultura pop.",
    coverImage: "/images/blog/hasta-70-veces-7-significado-marca.jpg",
    content: `<h2>Un versículo, una misión</h2>

<p>«Entonces Pedro se acercó y le preguntó: Señor, ¿cuántas veces perdonaré a mi hermano que peque contra mí? ¿Hasta siete? Jesús le dijo: No te digo hasta siete, sino hasta setenta veces siete.» — Mateo 18:21-22</p>

<p>Este versículo no es solo el nombre de nuestra marca. Es su razón de existir. Cuando Jesús respondió a Pedro con ese número imposible — 490 veces, básicamente el infinito del perdón — estaba diciendo algo radical: que el perdón no es un acto puntual sino una forma de vida.</p>

<h2>¿Por qué una marca de ropa?</h2>

<p>Porque la ropa es lenguaje. Cada camiseta que te pones dice algo al mundo. Algunos eligen logos de marcas de lujo. Otros, bandas de rock. Nosotros elegimos mensajes que importan de verdad.</p>

<p>70v7 nació de una convicción sencilla: que se puede vestir la fe sin que parezca un disfraz de catequesis. Que puedes llevar un mensaje profundo con una estética que mola. Que la fe católica y la cultura pop no son mundos opuestos — son dos lados de las mismas preguntas que nos hacemos todos: ¿quiénes somos? ¿A dónde vamos? ¿Qué vale la pena?</p>

<h2>Fe y cultura pop: la mezcla que nos define</h2>

<p>Si miras nuestros diseños, verás algo peculiar. Referentes de anime, manga, cultura friki... mezclados con símbolos de fe, versículos y santos. ¿Es irreverente? Creemos que no. Es exactamente lo contrario.</p>

<p>Goku sacrificándose por la Tierra. Naruto perdonando a quienes le odiaron toda su vida. Luffy dándolo todo por sus amigos. Estas historias resuenan precisamente porque tocan las mismas verdades que el Evangelio lleva proclamando dos mil años. El sacrificio. El perdón. La amistad radical. La fe en algo más grande que uno mismo.</p>

<p>No estamos trivializando la fe. Estamos reconociendo que Dios habla de muchas formas — incluida la cultura que consumen millones de jóvenes cada día.</p>

<h2>Para quién es 70v7</h2>

<p>Para el que va a misa el domingo y al salón del manga el sábado. Para la que reza el rosario y colecciona figuras de Dragon Ball. Para quien lleva su fe en el corazón y quiere llevarla también en la camiseta, sin que le miren raro.</p>

<p>En definitiva, para todos los que creen que la fe católica es lo más grande que les ha pasado... y que eso no tiene por qué significar renunciar a las cosas que les apasionan.</p>

<h2>El compromiso del 70v7</h2>

<p>Cada prenda que hacemos cumple tres requisitos: tiene un mensaje con sustancia (no frases vacías), tiene una estética trabajada (no clip-art de los 90) y está hecha con calidad (porque la ropa barata no es sostenible ni para ti ni para el planeta).</p>

<p>Creemos que la moda católica puede ser cool. No cool como tendencia pasajera, sino cool como algo auténtico, honesto, bien hecho. Como la fe misma cuando se vive de verdad.</p>

<p>Bienvenido a 70v7. Setenta veces siete. Siempre.</p>`,
  },
  {
    title: "¿Por qué Goku es una figura cristófora?",
    slug: "goku-figura-cristofora",
    excerpt: "Sacrificio, resurrección, protección de los inocentes. Los paralelismos entre Goku y Cristo son más profundos de lo que piensas. Un análisis serio desde la fe.",
    tags: "anime, Dragon Ball, fe, cultura pop, teología",
    seoTitle: "¿Por qué Goku es una figura cristófora? | Análisis 70v7",
    seoDescription: "Análisis de los paralelismos entre Goku de Dragon Ball y Cristo: sacrificio, resurrección y protección de los inocentes.",
    coverImage: "/images/blog/goku-figura-cristofora.jpg",
    content: `<h2>¿Qué es una figura cristófora?</h2>

<p>Una figura cristófora no es un Cristo disfrazado. No estamos diciendo que Goku <em>sea</em> Jesús ni que Toriyama escribiera una alegoría bíblica. Una figura cristófora es un personaje de ficción que, consciente o inconscientemente, encarna patrones narrativos que resuenan con la historia de Cristo. C.S. Lewis lo hizo deliberadamente con Aslan. Tolkien lo hizo sutilmente con Gandalf y Frodo. Y Akira Toriyama, probablemente sin saberlo, lo hizo con Son Goku.</p>

<h2>El sacrificio voluntario</h2>

<p>Es el paralelo más evidente. Goku muere voluntariamente al menos dos veces en la serie por salvar a los demás. En la saga de los Saiyajin, agarra a Raditz para que Piccolo pueda matarlos a ambos. En la saga de Cell, se teletransporta con Cell al Kaio-sama para que la explosión no destruya la Tierra.</p>

<p>En ambos casos, Goku no es víctima. Elige morir. «Nadie me quita la vida, sino que yo la doy por mí mismo», dijo Jesús en Juan 10:18. Goku hace exactamente eso: entrega su vida libremente por quienes ama.</p>

<p>Y no son muertes grandilocuentes con discursos épicos. Son decisiones instantáneas, casi naturales. Como si dar la vida por los demás fuera lo más lógico del mundo. Eso es exactamente lo que la teología cristiana llama <em>caridad</em> en su sentido más radical: el amor que se da sin calcular el coste.</p>

<h2>La resurrección</h2>

<p>Goku muere y vuelve. Varias veces. Las bolas de dragón son el mecanismo narrativo, pero la estructura es inconfundiblemente la del mito pascual: el héroe muere, desciende (entrena en el otro mundo) y regresa más fuerte que nunca.</p>

<p>En la saga de Namek, cuando Goku llega al planeta después de recuperarse de sus heridas, es casi una teofanía. Los villanos tiemblan. Los amigos se llenan de esperanza. «Ha vuelto.» Es el mismo efecto narrativo que la Resurrección tiene en los Evangelios: lo que parecía el final resulta ser un nuevo comienzo, más poderoso que el anterior.</p>

<h2>La protección de los inocentes</h2>

<p>Goku no pelea por gloria ni por venganza. Pelea para proteger. A su familia, a sus amigos, a la Tierra, al universo entero. Su motivación fundamental es siempre la misma: que los débiles no sufran a manos de los poderosos.</p>

<p>Esto conecta directamente con una de las imágenes más antiguas de Cristo en la tradición cristiana: el <em>Christus Victor</em>, el Cristo que vence al mal para liberar a los cautivos. No un rey que conquista por poder, sino un protector que se interpone entre el peligro y los indefensos.</p>

<h2>El perdón radical</h2>

<p>Aquí es donde Goku es más cristóforo que casi cualquier otro personaje de ficción. Vegeta intentó destruir la Tierra. Piccolo mató a Goku. Majin Buu exterminó a la humanidad entera. ¿La respuesta de Goku? Darles otra oportunidad. Siempre.</p>

<p>No es ingenuidad. Es una fe inquebrantable en que las personas pueden cambiar. «Setenta veces siete», dijo Jesús. Y Goku lo vive sin conocer el versículo. Vegeta se convierte en padre y protector. Piccolo se convierte en mentor de su hijo. El perdón de Goku transforma a sus enemigos en aliados, en amigos, en familia.</p>

<h2>La kenosis: el poder que se contiene</h2>

<p>En Filipenses 2:6-7, Pablo describe cómo Cristo, «siendo en forma de Dios, no estimó el ser igual a Dios como cosa a que aferrarse, sino que se despojó a sí mismo». Es lo que los teólogos llaman <em>kenosis</em>: el vaciamiento voluntario del poder.</p>

<p>Goku hace esto constantemente. Es el ser más poderoso del universo, pero vive como un campesino. Come arroz, cultiva rábanos, juega con sus hijos. No busca el poder por el poder. Lo usa cuando hace falta y luego vuelve a su vida sencilla. Es el rey que lava los pies a sus discípulos.</p>

<h2>No es idolatría, es reconocimiento</h2>

<p>Señalar estos paralelos no es poner a Goku al nivel de Cristo. Es reconocer algo que los primeros Padres de la Iglesia ya sabían: que la verdad se filtra en todas las culturas, en todas las historias. San Justino Mártir hablaba de las <em>semillas del Verbo</em> presentes en la filosofía pagana. Hoy podríamos encontrar esas mismas semillas en un manga japonés.</p>

<p>Porque si la historia del sacrificio, la resurrección y el perdón resuena en millones de personas a través de Dragon Ball, quizá sea porque esa historia es la más verdadera que se ha contado jamás. Y quizá Goku, sin saberlo, está señalando al Original.</p>`,
  },
  {
    title: "5 santos que serían personajes de anime",
    slug: "5-santos-personajes-anime",
    excerpt: "San Jorge contra el dragón, Juana de Arco en armadura, San Miguel con su espada... Si la Iglesia tuviera un estudio de anime, estos santos serían los protagonistas.",
    tags: "santos, anime, cultura pop, fe",
    seoTitle: "5 santos que serían personajes de anime | Blog 70v7",
    seoDescription: "San Jorge, San Miguel, Juana de Arco y más: 5 santos católicos con historias tan épicas que parecen sacadas de un anime shonen.",
    coverImage: "/images/blog/5-santos-personajes-anime.jpg",
    content: `<h2>Cuando la realidad supera la ficción</h2>

<p>Los fans del anime estamos acostumbrados a personajes con trasfondos épicos: guerreros que luchan contra demonios, líderes que inspiran ejércitos, mártires que lo dan todo por una causa mayor. Pero lo curioso es que la historia de la Iglesia está llena de personas reales cuyas vidas fueron igual de épicas — o más. Estos cinco santos tendrían fácilmente su propia serie de anime.</p>

<h2>1. San Jorge — El Dragón Slayer definitivo</h2>

<p><strong>Arquetipo anime:</strong> Protagonista shonen. Guerrero sagrado. Goblin Slayer pero católico.</p>

<p>Un soldado romano del siglo III que, según la leyenda, mató a un dragón que aterrorizaba una ciudad entera. La princesa encadenada como ofrenda. El caballero que llega solo. La lanza que atraviesa a la bestia. Es literalmente el plot de un isekai de fantasía.</p>

<p>Pero la historia real de Jorge es aún más impresionante que la leyenda. Fue un soldado cristiano en el ejército de Diocleciano que se negó a renunciar a su fe cuando el emperador ordenó la persecución de cristianos. Fue torturado durante días — según las hagiografías, sobrevivió al veneno, la rueda de cuchillas y el aceite hirviendo — y finalmente decapitado. Nunca cedió.</p>

<p>En anime sería ese personaje que sigue levantándose después de cada golpe letal. El que todos dan por muerto pero aparece de pie entre el polvo, con los ojos llenos de determinación. La versión histórica es exactamente eso, sin los poderes especiales.</p>

<h2>2. San Miguel Arcángel — El comandante celestial</h2>

<p><strong>Arquetipo anime:</strong> El guerrero OP que aparece en los momentos clave. Espadachín celestial. El Sephiroth bueno.</p>

<p>«¿Quién como Dios?» — eso significa su nombre en hebreo. Y es básicamente su grito de guerra. San Miguel es el arcángel que lideró los ejércitos del cielo contra Lucifer y sus ángeles rebeldes. Es el primer gran enfrentamiento épico de la historia: la batalla en el Cielo antes de que existiera el mundo.</p>

<p>Visualmente, es puro anime: armadura reluciente, espada flamígera, alas desplegadas, pisando al dragón derrotado. Los artistas del Renacimiento lo pintaron como un bishōnen con armadura. Es el diseño de personaje definitivo.</p>

<p>En términos de poder, es el ser más poderoso después de Dios. El general supremo. El protector de la Iglesia. Aparece en los momentos de mayor peligro — como esos personajes que solo se revelan cuando el villano final está a punto de ganar. «Cuando todo parecía perdido, una figura descendió del cielo...»</p>

<h2>3. Juana de Arco — La heroína imposible</h2>

<p><strong>Arquetipo anime:</strong> Protagonista de fantasy militar. Guerrera mística. Saber de Fate, pero real.</p>

<p>Una campesina analfabeta de 17 años que oye voces del cielo, convence al rey de Francia de que le dé un ejército, lidera la carga en Orleans y cambia el curso de la Guerra de los Cien Años. Todo esto en el siglo XV, cuando las mujeres no podían ni entrar en un campo de batalla.</p>

<p>Su historia tiene todos los tropos del anime: el/la protagonista humilde que descubre un don extraordinario. Los adultos poderosos que no le creen. La primera batalla donde demuestra su valor (recibe una flecha en el hombro y sigue luchando). Las victorias imposibles. Y el final trágico: traicionada por los suyos, vendida a los ingleses y quemada viva a los 19 años.</p>

<p>No es casualidad que Fate la convirtiera en Saber. La historia real de Juana ya tenía la estructura perfecta de un anime: ascenso meteórico, batallas épicas, traición y sacrificio. La diferencia es que ella lo vivió de verdad.</p>

<h2>4. San Sebastián — El mártir que no moría</h2>

<p><strong>Arquetipo anime:</strong> El personaje que sobrevive a lo imposible. Tank supremo. Tanque de regeneración humano.</p>

<p>Oficial romano del siglo III, cristiano en secreto que usaba su posición para ayudar a los cristianos encarcelados. Cuando lo descubrieron, el emperador Diocleciano ordenó que lo ataran a un poste y lo asaetearan con flechas. Los arqueros cumplieron. Lo dieron por muerto.</p>

<p>No murió.</p>

<p>Una mujer cristiana, Irene, fue a recoger su cuerpo para enterrarlo y lo encontró vivo. Lo cuidó hasta que se recuperó. ¿Y qué hizo Sebastián? ¿Huir? ¿Esconderse? No. Fue directamente al palacio imperial y se plantó delante de Diocleciano para reprocharle la persecución. El emperador, que probablemente pensó que estaba viendo un fantasma, ordenó que lo apalearan hasta matarlo esta vez.</p>

<p>En cualquier anime shonen, Sebastián sería el personaje que se levanta después del ataque definitivo del villano, se limpia la sangre y dice: «¿Eso es todo lo que tienes?». Excepto que él lo hizo de verdad. Dos veces.</p>

<h2>5. Santa Teresa de Ávila — La reformadora imparable</h2>

<p><strong>Arquetipo anime:</strong> La sensei sabia con más poder del que aparenta. Protagonista de slice of life que resulta ser la más fuerte del universo.</p>

<p>Teresa de Jesús no luchó contra dragones ni lideró ejércitos. Su campo de batalla fue algo mucho más difícil: la burocracia eclesiástica del siglo XVI. Y ganó.</p>

<p>Enferma crónica durante toda su vida (malaria, parálisis temporal, problemas cardíacos), Teresa fundó 17 conventos reformados recorriendo España en carromato por caminos de barro. Se enfrentó a obispos, nobles, inquisidores y a su propia orden religiosa. Escribió obras maestras de la literatura mística mientras gestionaba presupuestos, construía edificios y formaba comunidades.</p>

<p>Su arma más poderosa era su inteligencia, combinada con un sentido del humor devastador. «De devociones absurdas y santos con cara triste, líbranos Señor», escribió. Cuando el nuncio papal la llamó «fémina inquieta y andariega», ella siguió fundando conventos.</p>

<p>En anime sería esa maestra aparentemente frágil que entrena al protagonista y que, cuando llega el momento, resulta tener un nivel de poder que nadie sospechaba. Doctora de la Iglesia, patrona de escritores, una de las mayores místicas de la historia... y todo mientras le decía a Dios en sus oraciones: «Si así tratas a tus amigos, no me extraña que tengas tan pocos».</p>

<h2>La fe es la historia más épica</h2>

<p>El anime nos encanta porque cuenta historias de personas normales que hacen cosas extraordinarias. Pero los santos fueron personas normales que hicieron cosas extraordinarias <em>de verdad</em>. Sin animación. Sin tramas de relleno. Sin la garantía de que todo va a salir bien.</p>

<p>La próxima vez que veas un personaje de anime sacrificarse por sus amigos, recuerda que hubo gente real que hizo exactamente eso. Y que su historia sigue inspirando, dos mil años después, a marcas como la nuestra.</p>`,
  },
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
    title: "Moda católica para jóvenes: vestir la fe sin complejos",
    slug: "moda-catolica-jovenes-vestir-fe",
    excerpt: "La fe no es un uniforme. Se puede ser católico y vestir con estilo, con personalidad y sin parecer que vas de camino a un retiro espiritual permanente.",
    tags: "moda, fe, jóvenes, estilo, identidad",
    seoTitle: "Moda católica para jóvenes: vestir la fe con estilo",
    seoDescription: "Cómo vestir tu fe católica con estilo y sin complejos. Moda que expresa identidad, no un uniforme. Ideas para jóvenes católicos.",
    coverImage: "/images/blog/moda-catolica-jovenes-vestir-fe.jpg",
    content: `<h2>El problema de la «ropa cristiana»</h2>

<p>Seamos honestos: la mayoría de la ropa con mensajes cristianos es fea. Tipografías Comic Sans sobre fondos pastel. Palomas genéricas. Cruces con purpurina. «Jesús te ama» en WordArt. Es como si alguien hubiera decidido que para hablar de lo más grande del universo, el diseño gráfico era opcional.</p>

<p>Y eso crea un problema real. Si eres joven y católico, tus opciones han sido históricamente: llevar ropa «normal» (sin ninguna referencia a tu fe) o llevar ropa «cristiana» (y que parezca que te la compró tu abuela en un mercadillo parroquial). No hay término medio.</p>

<p>O no lo había.</p>

<h2>La fe como identidad, no como uniforme</h2>

<p>Tu fe es parte de quién eres. No todo lo que eres, pero sí algo fundamental. Y como todo lo que nos importa — la música que escuchamos, los libros que leemos, las causas que defendemos — merece expresarse de forma auténtica.</p>

<p>Expresar tu fe a través de la ropa no significa llevar un versículo en cada prenda. Significa que, cuando decides llevar un mensaje, ese mensaje tenga peso y el diseño esté a la altura. Significa que tu camiseta genere conversaciones, no vergüenza ajena.</p>

<h2>El estilo importa (y no es vanidad)</h2>

<p>Hay un mito católico de que preocuparse por el aspecto es vanidad. No lo es. San Juan Pablo II escribió extensamente sobre la belleza como camino hacia Dios. La Iglesia lleva dos mil años invirtiendo en arte, arquitectura y belleza visual. Las catedrales góticas no son funcionales — son hermosas, porque la belleza importa.</p>

<p>Si la Iglesia puede gastar siglos construyendo Notre-Dame, tú puedes gastar un minuto eligiendo una camiseta que haga justicia a tu mensaje.</p>

<h2>Referentes de estilo que mezclan fe y cultura</h2>

<p>No estamos inventando nada. La mezcla de fe y cultura pop lleva décadas ocurriendo:</p>

<p>Los raperos católicos como Lecrae o NF han demostrado que se puede hacer música con mensaje sin sacrificar la calidad. Los tatuadores cristianos crean piezas que son obras de arte. Instagram y TikTok están llenos de creadores católicos que hablan de fe con estética de 2024.</p>

<p>La clave es siempre la misma: <strong>autenticidad</strong>. No intentar parecer algo que no eres. No adoptar una estética solo porque «vende». Ser genuinamente tú, con tu fe y con tu estilo, sin que uno anule al otro.</p>

<h2>Cómo integrar prendas con mensaje en tu estilo</h2>

<p><strong>La regla del equilibrio:</strong> Si llevas una camiseta con un mensaje potente, el resto del outfit puede ser neutro. Vaqueros, sneakers, una chaqueta sencilla. Deja que la camiseta hable.</p>

<p><strong>Layering:</strong> Una camiseta 70v7 debajo de una camisa abierta, una chaqueta o una sudadera con cremallera. Se ve el diseño parcialmente, genera curiosidad. Es una forma más sutil de llevar el mensaje.</p>

<p><strong>Oversized + accesorios:</strong> Una camiseta oversized con unos buenos accesorios (cadena con cruz, pulsera de cuentas, rosario visible) crea un look cohesionado que dice «esto no es casualidad, es intencional».</p>

<p><strong>Streetwear espiritual:</strong> Combina tu prenda 70v7 con gorras, cargo pants y zapatillas de tendencia. El contraste entre la estética urbana y el mensaje profundo es exactamente lo que hace que funcione.</p>

<h2>No es proselitismo, es identidad</h2>

<p>Vestir tu fe no es ir por la calle convirtiendo gente. Es lo mismo que un fan de Star Wars que lleva una camiseta del Halcón Milenario o un skater con una camiseta de Thrasher: estás mostrando algo que forma parte de ti.</p>

<p>La diferencia es que tu «fandom» cambió tu vida de verdad. Y si alguien te pregunta por tu camiseta, tienes algo genuino que contar. No un argumento de ventas, sino tu experiencia.</p>

<p>Eso es lo que hacemos en 70v7: darte la herramienta para que esa conversación empiece. El resto lo pones tú.</p>`,
  },
  {
    title: "El arte del perdón: lo que el 70x7 nos enseña hoy",
    slug: "arte-del-perdon-70x7-ensenanza",
    excerpt: "Setenta veces siete no es un número: es una revolución. ¿Qué significa realmente perdonar en un mundo que celebra la venganza y la cancelación?",
    tags: "fe, perdón, reflexión, Mateo 18:22, espiritualidad",
    seoTitle: "El arte del perdón: lo que el 70x7 nos enseña hoy",
    seoDescription: "Reflexión sobre el perdón desde Mateo 18:22 aplicado a la vida moderna. Qué significa perdonar 70 veces 7 en la era de la cancelación.",
    coverImage: "/images/blog/arte-del-perdon-70x7-ensenanza.jpg",
    content: `<h2>Un número imposible</h2>

<p>Cuando Pedro preguntó «¿cuántas veces debo perdonar?», estaba siendo generoso. La tradición rabínica de su época sugería perdonar tres veces. Pedro duplicó esa cifra y añadió una: «¿Hasta siete?». Probablemente esperaba que Jesús le diera una palmadita en la espalda por su magnanimidad.</p>

<p>«No te digo hasta siete, sino hasta setenta veces siete.»</p>

<p>490 veces. Es decir: deja de contar. El perdón no es un cupo que se agota. Es una disposición permanente del corazón.</p>

<h2>Lo que el perdón no es</h2>

<p>Antes de hablar de lo que el perdón sí es, aclaremos lo que no es, porque hay mucha confusión que hace daño:</p>

<p><strong>Perdonar no es olvidar.</strong> Tu memoria no tiene un botón de borrar. Recordar lo que pasó es normal y sano. Perdonar es decidir que ese recuerdo ya no controla tus decisiones ni tus emociones.</p>

<p><strong>Perdonar no es justificar.</strong> «Te perdono» no significa «lo que hiciste estuvo bien». Puedes perdonar a alguien y al mismo tiempo reconocer que lo que hizo fue profundamente incorrecto.</p>

<p><strong>Perdonar no es reconciliar.</strong> Puedes perdonar a alguien y decidir que esa persona ya no tiene lugar en tu vida. El perdón es unilateral: lo decides tú, independientemente de lo que haga el otro. La reconciliación requiere que ambas partes trabajen.</p>

<p><strong>Perdonar no es ser débil.</strong> Es exactamente lo contrario. Cualquiera puede dejarse llevar por el rencor — es la opción por defecto. Elegir perdonar requiere una fuerza enorme.</p>

<h2>El perdón en la era de la cancelación</h2>

<p>Vivimos en una cultura que ha elevado la venganza a forma de arte. Las redes sociales funcionan como tribunales públicos donde un error — a veces de hace décadas — puede costarte la carrera, las amistades y la reputación. No hay proporcionalidad. No hay redención. No hay perdón.</p>

<p>En este contexto, el mensaje del 70x7 es más contracultural que nunca. No dice «ignora el daño». Dice «no dejes que el daño te defina». No dice «los demás pueden hacer lo que quieran contigo». Dice «tú decides si el rencor se queda o se va».</p>

<p>Es una invitación radical a la libertad interior. Porque el rencor no castiga al otro — te castiga a ti. Es como beber veneno esperando que el otro se muera.</p>

<h2>El perdón como práctica diaria</h2>

<p>Jesús no dijo setenta veces siete porque esperara que nos hicieran daño 490 veces. Lo dijo porque sabía que el perdón no es un acto heroico puntual sino una disciplina diaria. Igual que no te pones en forma con un solo día de gimnasio, no aprendes a perdonar con un solo acto de perdón.</p>

<p>Se practica con lo pequeño: el compañero que te cortó en la reunión, el amigo que canceló planes a última hora, el familiar que hizo ese comentario innecesario. Cada una de esas pequeñas ofensas es una oportunidad de entrenar el músculo del perdón.</p>

<p>Y cuando llegue algo grande — y llegará, porque la vida es así — tendrás el músculo preparado.</p>

<h2>El ejemplo imposible</h2>

<p>«Padre, perdónalos, porque no saben lo que hacen.» Jesús dijo esto mientras lo estaban matando. No después, con perspectiva. No desde la distancia segura del tiempo. En el momento mismo del dolor máximo, eligió perdonar.</p>

<p>Es el estándar. No uno que podamos alcanzar con nuestras fuerzas, pero sí el horizonte hacia el que caminar. Y cada vez que elegimos perdonar — cada una de esas setenta veces siete — estamos un paso más cerca.</p>

<h2>Perdonarte a ti mismo</h2>

<p>Hay un perdón del que se habla menos pero que es igual de importante: el que te debes a ti mismo. Muchos somos expertos en perdonar a los demás y pésimos en perdonarnos nuestros propios errores. Cargamos culpas, vergüenzas y arrepentimientos como piedras en una mochila.</p>

<p>El 70x7 también aplica aquí. Si Dios, que lo sabe todo, elige perdonarte, ¿quién eres tú para no hacerlo? Negarte el perdón a ti mismo es, en cierto modo, decir que tu estándar es más alto que el de Dios. Y eso, con todo el respeto, es bastante arrogante.</p>

<p>Suelta la mochila. Setenta veces siete. También para ti.</p>`,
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
  console.log("Sembrando posts del blog 70v7...")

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
