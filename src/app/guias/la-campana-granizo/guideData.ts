export type GuideLang = 'es' | 'en';

export interface MilestoneItem {
  id: string;
  altitude: string;
  distance: string;
  timeFromStart: string;
  image: string;
  title: Record<GuideLang, string>;
  tag: Record<GuideLang, string>;
  description: Record<GuideLang, string>;
  guideTip: Record<GuideLang, string>;
}

export interface SpeciesItem {
  id: string;
  category: 'flora' | 'fauna';
  scientificName: string;
  image: string;
  badgeType: 'endemic' | 'warning' | 'endangered' | 'wildlife';
  name: Record<GuideLang, string>;
  badge: Record<GuideLang, string>;
  whereToSpot: Record<GuideLang, string>;
  summary: Record<GuideLang, string>;
  funFact: Record<GuideLang, string>;
}

export interface TipItem {
  icon: 'flame' | 'droplets' | 'signal' | 'shield' | 'mountain' | 'leaf';
  title: Record<GuideLang, string>;
  body: Record<GuideLang, string>;
}

export const MILESTONES: MilestoneItem[] = [
  {
    id: 'granizo',
    altitude: '420 m',
    distance: 'Km 0.0',
    timeFromStart: '00:00',
    image: '/images/parque_la_campana.jpg',
    title: {
      es: 'Portería CONAF Sector Granizo',
      en: 'CONAF Granizo Ranger Station',
    },
    tag: {
      es: 'Inicio del Sendero El Andinista',
      en: 'El Andinista Trailhead',
    },
    description: {
      es: 'Puerta de entrada a la Reserva de la Biósfera UNESCO (declarada en 1984). Aquí realizamos el registro obligatorio con documento físico, briefing de seguridad de cordada y comenzamos a internarnos en el bosque esclerófilo nativo.',
      en: 'Gateway to the UNESCO Biosphere Reserve (designated in 1984). Here we complete mandatory park check-in with physical ID/passport, run our rope-team safety briefing, and step into native sclerophyllous forest.',
    },
    guideTip: {
      es: 'Los primeros 25 minutos sirven para calentar y regular el ritmo respiratorio. Aprovecha la sombra de este tramo.',
      en: 'Use the first 25 minutes to warm up and lock in a steady breathing pace. Enjoy the shaded canopy while it lasts.',
    },
  },
  {
    id: 'mina',
    altitude: '1.265 m',
    distance: 'Km 5.0',
    timeFromStart: '2h – 2h 30m',
    image: '/images/la-campana/mina-pronosticada.jpg',
    title: {
      es: 'Mina La Pronosticada',
      en: 'La Pronosticada Historic Mine',
    },
    tag: {
      es: 'Hito Minero y Punto de Control CONAF',
      en: '19th-Century Mine & CONAF Checkpoint',
    },
    description: {
      es: 'Antiguos piques mineros de cuarzo, cobre y hierro explotados entre los siglos XIX y XX. Es el gran mirador intermedio sobre el valle de Olmué, punto oficial de control horario CONAF (~12:00 hrs) y objetivo final en días de semana (mar–jue).',
      en: 'Historic 19th–20th century quartz, copper, and iron mining shafts perched above the Olmué valley. Serves as the official CONAF cutoff checkpoint (~12:00 PM) and the turnaround highlight on weekdays (Tue–Thu).',
    },
    guideTip: {
      es: 'Pausa clave para recargar electrolitos, revisar nivel de energía y nunca ingresar a los socavones antiguos.',
      en: 'Key stop for electrolytes and energy check. Stay strictly outside the historic mine shafts.',
    },
  },
  {
    id: 'robledal',
    altitude: '1.450 m',
    distance: 'Km 5.8',
    timeFromStart: '3h – 3h 15m',
    image: '/images/la-campana/flora-roble.jpg',
    title: {
      es: 'Robledal de Santiago y La Gotera',
      en: 'Santiago Oak Forest & La Gotera',
    },
    tag: {
      es: 'Ecosistema Relicto de la Era Glacial',
      en: 'Ice Age Relict Ecosystem',
    },
    description: {
      es: 'El paisaje cambia abruptamente: aparecen los robles de Santiago (Nothofagus macrocarpa), el bosque caducifolio de robles más al norte de toda Sudamérica. Más arriba, La Gotera marca el inicio del terreno rocoso alpino costero.',
      en: 'The landscape shifts dramatically into Santiago Oak woodland (Nothofagus macrocarpa)—the northernmost deciduous oak forest in South America. Above it, La Gotera marks the transition to steep coastal alpine rock.',
    },
    guideTip: {
      es: 'En verano no confíes en vertientes estacionales: lleva el 100% de tu agua desde la base.',
      en: 'Do not rely on seasonal springs in summer—carry 100% of your water from the trailhead.',
    },
  },
  {
    id: 'darwin',
    altitude: '1.700 m',
    distance: 'Km 6.4',
    timeFromStart: '3h 30m – 4h',
    image: '/images/la-campana/darwin-ridge.jpg',
    title: {
      es: 'Placa Conmemorativa Charles Darwin',
      en: 'Charles Darwin Commemorative Plaque',
    },
    tag: {
      es: 'Hito Histórico 17 de Agosto de 1834',
      en: 'Historic Landmark · August 17, 1834',
    },
    description: {
      es: 'Al pie del gran paredón granítico superior se encuentra la placa que homenajea el ascenso de Charles Darwin durante la expedición del HMS Beagle. Un mirador espectacular sobre los valles de la V Región y el cordón andino.',
      en: 'At the foot of the upper granite headwall stands the plaque honoring Charles Darwin’s ascent during the HMS Beagle expedition—offering sweeping views across central Chile’s coastal valleys and the High Andes.',
    },
    guideTip: {
      es: 'Antes de atacar los últimos metros de roca, guarda bastones si necesitas usar manos y atento a piedras sueltas.',
      en: 'Before tackling the final rocky pitch, stow poles if you need hands on rock and watch closely for loose stones.',
    },
  },
  {
    id: 'cumbre',
    altitude: '1.880 m',
    distance: 'Km 7.0 (14 km total)',
    timeFromStart: '4h – 5h',
    image: '/images/la-campana/cumbre-hero.jpg',
    title: {
      es: 'Cumbre Cerro La Campana',
      en: 'Cerro La Campana Summit',
    },
    tag: {
      es: 'Panorámica 360°: Pacífico y Aconcagua',
      en: '360° Panorama: Pacific Ocean to Aconcagua',
    },
    description: {
      es: 'Coronando inmensos bloques graníticos esculpidos por millones de años, la cumbre regala una vista irrepetible: al oeste el Océano Pacífico y la bahía de Valparaíso; al este la muralla de la Cordillera de los Andes con el coloso Aconcagua (6.961 m).',
      en: 'Atop massive weathered granite boulders, the summit rewards you with one of Chile’s rarest panoramas: the Pacific Ocean and Valparaíso Bay to the west, and the towering Andes wall with Mt. Aconcagua (6,961 m) to the east.',
    },
    guideTip: {
      es: 'Abierto vie–dom y festivos. Máximo 30 min en cumbre y descenso obligatorio a las 14:00 hrs por normativa CONAF.',
      en: 'Open Fri–Sun & holidays only. Max 30 minutes at the summit and mandatory descent at 2:00 PM per CONAF rules.',
    },
  },
];

export const SPECIES: SpeciesItem[] = [
  {
    id: 'palma-chilena',
    category: 'flora',
    scientificName: 'Jubaea chilensis',
    image: '/images/la-campana/flora-palma-roble.jpg',
    badgeType: 'endangered',
    name: {
      es: 'Palma Chilena',
      en: 'Chilean Wine Palm',
    },
    badge: {
      es: 'Endémica · En Peligro',
      en: 'Endemic · Endangered',
    },
    whereToSpot: {
      es: 'Quebradas soleadas y miradores hacia Ocoa',
      en: 'Sunlit ravines & overlooks toward Ocoa',
    },
    summary: {
      es: 'Una de las palmeras más australes y longevas del mundo. Su tronco liso y robusto puede superar el metro de diámetro y vivir entre 400 y 800 años.',
      en: 'One of the southernmost and longest-living palms on Earth. Its stout smooth grey trunk can exceed a meter in diameter and live 400 to 800 years.',
    },
    funFact: {
      es: 'Charles Darwin la describió con asombro en 1834; sus frutos ("coquitos") maduran recién cuando la palma supera los 60 años de edad.',
      en: 'Charles Darwin marveled at them in 1834; these palms take over 60 years just to begin producing their miniature coconuts ("coquitos").',
    },
  },
  {
    id: 'roble-santiago',
    category: 'flora',
    scientificName: 'Nothofagus macrocarpa',
    image: '/images/la-campana/flora-roble.jpg',
    badgeType: 'endemic',
    name: {
      es: 'Roble de Santiago',
      en: 'Santiago Oak',
    },
    badge: {
      es: 'Relicto Glacial · Endémico',
      en: 'Glacial Relict · Endemic',
    },
    whereToSpot: {
      es: 'Laderas altas entre 1.200 m y 1.600 m (sobre La Mina)',
      en: 'Upper slopes between 1,200 m and 1,600 m (above the Mine)',
    },
    summary: {
      es: 'Conforman los bosques caducifolios de robles más septentrionales de Sudamérica. Sobreviven como "islas climáticas" en las alturas frescas desde las glaciaciones del Pleistoceno.',
      en: 'Forms the northernmost deciduous oak forests in South America—living "climatic islands" stranded on cool coastal ridges since the Pleistocene ice ages.',
    },
    funFact: {
      es: 'En otoño sus hojas tiñen la montaña de rojo intenso y ocre, un contraste único frente al bosque siempreverde inferior.',
      en: 'In autumn its canopy ignites in deep crimson and ochre—a striking contrast against the evergreen sclerophyllous slopes below.',
    },
  },
  {
    id: 'litre-boldo',
    category: 'flora',
    scientificName: 'Lithraea caustica · Peumus boldus',
    image: '/images/la-campana/flora-litre-boldo.jpg',
    badgeType: 'warning',
    name: {
      es: 'Litre (Precaución) y Boldo Nativo',
      en: 'Litre (Do Not Touch) & Native Boldo',
    },
    badge: {
      es: '⚠️ Precaución Litre en Ruta',
      en: '⚠️ Trail Caution: Litre Resin',
    },
    whereToSpot: {
      es: 'Bosque esclerófilo (420 m – 1.200 m)',
      en: 'Lower sclerophyllous forest (420 m – 1,200 m)',
    },
    summary: {
      es: 'El Litre posee hojas verde brillante con nervaduras amarillentas marcadas: su resina (litreol) puede causar dermatitis alérgica al roce. A su lado crece el Boldo, de hojas ásperas y aroma medicinal inconfundible, junto al Quillay (rico en saponina natural).',
      en: 'Litre has glossy dark-green leaves with bright yellow veins—its resin (litreol) triggers allergic skin rashes on contact. Growing beside it is aromatic Boldo (used in Chilean herbal medicine) and Quillay (natural saponin bark).',
    },
    funFact: {
      es: 'En el campo chileno la tradición dice "saludar al litre" al pasar para no irritarse; en la práctica, simplemente evita rozar sus ramas o descansar bajo su sombra.',
      en: 'Local folklore says you must greet the Litre tree politely to avoid its rash—in practice, simply avoid brushing its branches or sitting directly beneath it.',
    },
  },
  {
    id: 'condor-andino',
    category: 'fauna',
    scientificName: 'Vultur gryphus',
    image: '/images/la-campana/fauna-condor.jpg',
    badgeType: 'wildlife',
    name: {
      es: 'Cóndor Andino y Rapaces',
      en: 'Andean Condor & Birds of Prey',
    },
    badge: {
      es: 'Avistamiento en Altura',
      en: 'High-Ridge Sighting',
    },
    whereToSpot: {
      es: 'Térmicas sobre La Mina, Placa de Darwin y Cumbre',
      en: 'Thermal updrafts above La Mina, Darwin Plaque & Summit',
    },
    summary: {
      es: 'Con más de 3 metros de envergadura, el cóndor aprovecha las corrientes térmicas entre la Cordillera de la Costa y los Andes para planear sin aletear. También abundan águilas moras, peucos y tiuques.',
      en: 'With a wingspan exceeding 3 meters (10 ft), Andean Condors ride warm thermal updrafts between the Coastal Range and the Andes without flapping. Black-chested Buzzard-Eagles and hawks also patrol the ridge.',
    },
    funFact: {
      es: 'Entre las 11:00 y 14:00 hrs el calentamiento solar genera las mejores térmicas: mira al cielo sobre los farellones rocosos.',
      en: 'Midday sun (11:00 AM – 2:00 PM) creates the strongest thermal columns—scan the sky right along the granite cliff faces.',
    },
  },
  {
    id: 'zorro-culpeo',
    category: 'fauna',
    scientificName: 'Lycalopex culpaeus',
    image: '/images/la-campana/fauna-zorro.jpg',
    badgeType: 'wildlife',
    name: {
      es: 'Zorro Culpeo y Zorro Chilla',
      en: 'Andean Fox (Culpeo) & Grey Fox',
    },
    badge: {
      es: 'Fauna Silvestre Protegida',
      en: 'Protected Native Wildlife',
    },
    whereToSpot: {
      es: 'Bordes de sendero al amanecer y zona de La Mina',
      en: 'Trail edges at dawn & around La Mina',
    },
    summary: {
      es: 'El zorro culpeo es el cánido silvestre más grande de Chile, reconocible por sus patas rojizas y cola tupida. Habita las quebradas cazando roedores nativos como degús y cururos.',
      en: 'Chile’s largest native fox, recognized by its reddish legs and bushy black-tipped tail. It patrols the hillsides hunting native rodents such as degus and cururos.',
    },
    funFact: {
      es: 'Regla de oro del parque: NUNCA alimentes a los zorros ni dejes restos de comida. La comida humana altera su conducta natural y los expone a enfermedades.',
      en: 'Golden park rule: NEVER feed foxes or leave food scraps. Human food disrupts their natural foraging and exposes them to disease.',
    },
  },
  {
    id: 'lagartija-liolaemus',
    category: 'fauna',
    scientificName: 'Liolaemus spp. · Pteroptochos megapodius',
    image: '/images/la-campana/fauna-lagartija.jpg',
    badgeType: 'endemic',
    name: {
      es: 'Lagartijas de Roquerío y Aves del Matorral',
      en: 'Granite Rock Lizards & Scrubland Birds',
    },
    badge: {
      es: 'Endémicas de Chile Central',
      en: 'Central Chile Endemics',
    },
    whereToSpot: {
      es: 'Rocas soleadas y matorral bajo en todo el ascenso',
      en: 'Sun-warmed boulders & scrub throughout the climb',
    },
    summary: {
      es: 'Sobre los bloques de granodiorita verás lagartijas endémicas del género Liolaemus termorregulándose al sol. Entre los arbustos escucharás el canto grave de la Turca y verás Loicas de pecho rojo, Tencas y Carpinteros.',
      en: 'On sun-warmed granite boulders you’ll spot endemic Liolaemus lizards basking. In the brush listen for the deep hoot of the endemic Moustached Turca alongside red-breasted Long-tailed Meadowlarks and woodpeckers.',
    },
    funFact: {
      es: 'Chile central es uno de los mayores laboratorios evolutivos de reptiles del planeta, con decenas de especies de Liolaemus adaptadas a cada piso altitudinal.',
      en: 'Central Chile is one of the world’s richest evolutionary laboratories for reptiles, with dozens of Liolaemus species specialized to specific elevation bands.',
    },
  },
];

export const PACKING_ITEMS: { id: string; required: boolean; label: Record<GuideLang, string>; detail: Record<GuideLang, string> }[] = [
  {
    id: 'id-doc',
    required: true,
    label: { es: 'Cédula de Identidad o Pasaporte físico', en: 'Physical Passport or ID Card' },
    detail: { es: 'Exigido por guardaparques CONAF junto al pase digital.', en: 'Required by CONAF park rangers alongside your digital pass.' },
  },
  {
    id: 'footwear',
    required: true,
    label: { es: 'Calzado de trail o bototos con buen agarre', en: 'Trail-running shoes or hiking boots with lugged grip' },
    detail: { es: 'Prohibida suela lisa urbana por piedra suelta y pendiente.', en: 'Flat city sneakers are unsafe on steep loose granite gravel.' },
  },
  {
    id: 'water',
    required: true,
    label: { es: '2,5 a 3 litros de agua + electrolitos', en: '2.5 to 3 liters of water + electrolytes' },
    detail: { es: 'Sin puntos confiables de recarga en temporada seca.', en: 'No reliable trail refills during dry summer months.' },
  },
  {
    id: 'layers',
    required: true,
    label: { es: 'Vestimenta en capas + cortaviento liviano', en: 'Breathable layers + lightweight windbreaker' },
    detail: { es: 'Calor fuerte en el valle y ráfagas frescas en el portezuelo.', en: 'Hot valley climb with brisk winds along the upper ridge.' },
  },
  {
    id: 'sun',
    required: true,
    label: { es: 'Gorro, lentes UV y bloqueador FPS 50+', en: 'Sun hat, UV sunglasses & SPF 50+ sunscreen' },
    detail: { es: 'Exposición solar directa sobre los 1.200 m.', en: 'Direct, high-UV exposure above 1,200 m.' },
  },
  {
    id: 'food',
    required: true,
    label: { es: 'Ración de marcha fría (frutos secos, fruta, sándwich)', en: 'Cold trail lunch & energy snacks (nuts, fruit, sandwich)' },
    detail: { es: 'En salidas guiadas incluimos box lunch; cero fuego ni cocinillas.', en: 'Guided trips include box lunch; zero fire or camp stoves allowed.' },
  },
  {
    id: 'poles',
    required: false,
    label: { es: 'Bastones de trekking (muy recomendados)', en: 'Trekking poles (strongly recommended)' },
    detail: { es: 'Reducen hasta un 25% el impacto en rodillas en los -1.450 m de bajada.', en: 'Cuts knee impact by up to 25% on the steep -1,450 m descent.' },
  },
];

export const SAFETY_TIPS: TipItem[] = [
  {
    icon: 'flame',
    title: { es: 'Prohibición Total de Fuego y Cocinillas', en: 'Zero Fire & Camp Stove Ban' },
    body: {
      es: 'Por riesgo extremo de incendios en bosque mediterráneo está estrictamente prohibido encender fuego, fumar o usar cocinillas a gas dentro del parque.',
      en: 'Due to extreme Mediterranean wildfire danger, open flames, smoking, and gas stoves are strictly prohibited anywhere inside the park.',
    },
  },
  {
    icon: 'droplets',
    title: { es: 'Hidratación Temprana y Calor de Verano', en: 'Early Start & Summer Heat Management' },
    body: {
      es: 'Bebe sorbos constantes cada 20–30 minutos antes de sentir sed. En verano iniciamos el sendero a primera hora para evitar las horas pico de radiación.',
      en: 'Sip water steadily every 20–30 minutes before thirst sets in. In summer we hit the trail early to beat peak midday heat and UV.',
    },
  },
  {
    icon: 'mountain',
    title: { es: 'Roca Suelta y Horarios de Corte CONAF', en: 'Loose Rock & Strict CONAF Turnaround Times' },
    body: {
      es: 'En el tramo final hacia cumbre avisa de inmediato si cae una piedra ("¡PIEDRA!" / "ROCK!"). El descenso desde cumbre es obligatorio a las 14:00 hrs.',
      en: 'On the upper rocky headwall shout "ROCK!" immediately if a stone dislodges. Summit turnaround is strictly enforced at 2:00 PM.',
    },
  },
  {
    icon: 'signal',
    title: { es: 'Señal Celular Limitada · Radio y Satélite', en: 'Limited Cell Signal · VHF & Satellite Comms' },
    body: {
      es: 'La cobertura móvil es nula o muy intermitente en quebradas. En nuestras salidas operamos con radio VHF, botiquín de trauma y comunicación satelital.',
      en: 'Mobile reception is weak or absent across most of the trail. Our guided rope teams carry VHF radios, backcountry trauma kits, and satellite comms.',
    },
  },
  {
    icon: 'leaf',
    title: { es: 'No Deje Rastro (Leave No Trace)', en: 'Leave No Trace Ethics' },
    body: {
      es: 'Toda basura —incluyendo cáscaras de fruta y papel higiénico— vuelve en tu mochila. No arranques flora nativa ni alimentes fauna silvestre.',
      en: 'Pack out 100% of your waste—including fruit peels and tissue. Never pick native plants or feed wildlife.',
    },
  },
  {
    icon: 'shield',
    title: { es: 'Emergencias Locales', en: 'Local Emergency Contacts' },
    body: {
      es: 'Guardaparques Granizo: +56 9 9649 5720 · CONAF Incendios: 130 · Carabineros: 133 · Bomberos: 132 · Atención médica: CESFAM Olmué y Hospital de Limache.',
      en: 'Granizo Park Rangers: +56 9 9649 5720 · CONAF Fire: 130 · Police: 133 · Fire Dept: 132 · Medical: Olmué CESFAM & Limache Hospital.',
    },
  },
];
