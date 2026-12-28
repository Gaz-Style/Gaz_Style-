'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Mountain, Compass, Clock, TrendingUp, MapPin, ShieldAlert,
  Flame, Droplets, Radio, Leaf, CheckCircle2, Circle,
  AlertTriangle, Sparkles, MessageCircle, Printer, Globe,
  Binoculars, TreePine, ArrowRight, Calendar, BookOpen, Car, Flag,
  UtensilsCrossed, ExternalLink, Building2
} from 'lucide-react';
import { GuideLang, MILESTONES, SPECIES, PACKING_ITEMS, SAFETY_TIPS, ITINERARY_BY_MODE, CHILEAN_RESTAURANTS } from './guideData';

const COPY = {
  es: {
    back: 'Volver a Santiago Hiking',
    badge: 'RESERVA DE LA BIÓSFERA UNESCO · SECTOR GRANIZO, OLMUÉ',
    heroTitle: 'Parque Nacional La Campana',
    heroSubtitle: 'Guía Oficial de Expedición: Sendero El Andinista & Ruta de Charles Darwin',
    heroLead: 'Todo lo que necesitas conocer antes de subir: hitos del sendero, el relato histórico de 1834, flora y fauna endémica de Chile central, reglas CONAF y checklist interactivo de equipo.',
    statAlt: 'Cumbre Máxima',
    statDist: 'Distancia I/V',
    statGain: 'Desnivel Positivo',
    statTime: 'Duración Total',
    modeHeading: 'Elige tu Modalidad de Ascenso',
    modeSub: 'CONAF divide el acceso al Sector Granizo en dos tickets según el día de la semana. Recuerda: el parque permanece CERRADO los lunes.',
    modeMinaTitle: 'Mina La Pronosticada',
    modeMinaDays: 'Martes a Domingo · 08:30 – 17:00 hrs',
    modeMinaDesc: 'Ideal entre semana o para un ritmo moderado-exigente. Recorre el bosque esclerófilo hasta los históricos piques mineros (1.265 m) con vistas panorámicas al valle de Olmué.',
    modeMinaSpecs: '10 km I/V · +850 m · 4,5–5,5 hrs · Ticket Sector Granizo ($4.500 NAC / $9.400 EXT)',
    modeSummitTitle: 'Cumbre La Campana (El Andinista)',
    modeSummitDays: 'Viernes, Sábado, Domingo y Festivos · Ingreso máx. 09:00 AM',
    modeSummitDesc: 'El gran desafío de la Cordillera de la Costa: cruza La Mina, el robledal relicto y la Placa de Darwin hasta los 1.880 m para ver el Pacífico y el Aconcagua al mismo tiempo.',
    modeSummitSpecs: '14 km I/V · +1.450 m · 7–9 hrs · Ticket Sendero Cumbre ($4.700 NAC / $8.900 EXT)',
    closedAlert: 'Importante CONAF: Parque cerrado los días LUNES · Documento de identidad o pasaporte físico obligatorio en portería · Descenso de cumbre a las 14:00 hrs.',
    itineraryEyebrow: 'ITINERARIO PUERTA A PUERTA · HORA A HORA',
    itineraryTitle: 'Cronograma Completo del Día',
    itinerarySub: 'Desde el pick-up en tu hotel en Santiago, paradas técnicas de ida y vuelta, ingreso/salida de CONAF hasta el regreso puerta a puerta. Los horarios se ajustan dinámicamente según la modalidad seleccionada arriba.',
    itineraryNote: 'Los horarios de caminata son estimados y se adaptan al ritmo real de la cordada, respetando siempre los horarios límite de CONAF.',
    conciergeBannerTitle: 'Itinerario Personalizado de tu Cordada',
    conciergeHotelLabel: 'Pick-up & Drop-off',
    conciergeDateLabel: 'Fecha Confirmada',
    lunchEyebrow: 'GASTRONOMÍA TÍPICA CHILENA EN OLMUÉ · OPCIONAL',
    lunchTitle: '3 Opciones de Almuerzo Típico Chileno',
    lunchSub: 'Al salir del parque (~14:15 hrs) podemos detenernos a disfrutar auténtica cocina chilena del valle antes de regresar a Santiago. Esta parada es opcional y el consumo en restaurante corre por cuenta de cada participante.',
    lunchNoStopNote: 'Si el grupo prefiere comer el box lunch incluido en la montaña y volver directo sin restaurante, llegamos al hotel cerca de las 16:15 hrs.',
    lunchDishesLabel: 'Platos típicos recomendados:',
    lunchMapBtn: 'Ver en Maps',
    lunchPickBtn: 'Me tinca esta opción',
    lunchPickedTag: 'Seleccionado',
    lunchConfirmWa: 'Confirmar restaurante elegido con Gaz',
    milestonesEyebrow: 'RADIOGRAFÍA DEL SENDERO',
    milestonesTitle: 'Hitos del Ascenso Tramo a Tramo',
    milestonesSub: 'De los 420 m en portería hasta los 1.880 m en el bloque somital: así cambia el terreno, la vegetación y el horizonte.',
    guideTipLabel: 'Tip de Cordada',
    darwinEyebrow: 'HISTORIA EN LA MONTAÑA · 17 DE AGOSTO DE 1834',
    darwinTitle: 'Siguiendo las Huellas de Charles Darwin',
    darwinP1: 'Con apenas 25 años, durante la expedición del bergantín HMS Beagle, Charles Darwin cabalgó desde Valparaíso hacia Quillota y Olmué junto a guías huasos locales para escalar el Cerro La Campana.',
    darwinP2: 'La noche del 16 de agosto acampó junto a la vertiente Agua del Guanaco bajo un refugio de coligües, asando charqui y tomando mate mientras veía los mástiles de los barcos en Valparaíso a 26 millas y los picos nevados del Aconcagua teñirse de rosado al atardecer.',
    darwinQuote: '«Pasamos el día en la cumbre de la montaña, y jamás me pareció tan corto el tiempo. Chile, limitado por los Andes y por el Océano Pacífico, se extiende a nuestros pies como un vasto plano.»',
    darwinSource: 'Charles Darwin — Diario de viaje de un naturalista alrededor del mundo (1834)',
    bioEyebrow: 'ECOSISTEMA MEDITERRÁNEO ÚNICO EN EL PLANETA',
    bioTitle: 'Guía Visual de Flora y Fauna',
    bioSub: 'Solo 5 regiones en el mundo tienen clima mediterráneo. Aprende a reconocer las especies endémicas clave (y el árbol que debes evitar tocar) durante tu caminata.',
    filterAll: 'Todas',
    filterFlora: 'Flora Endémica',
    filterFauna: 'Fauna Silvestre',
    whereLabel: 'Dónde verla:',
    factLabel: 'Dato de Montaña:',
    packingEyebrow: 'PREPARA TU MOCHILA',
    packingTitle: 'Checklist Interactivo de Equipo',
    packingSub: 'Toca cada ítem para marcarlo a medida que preparas tu mochila. Llegar con el equipo correcto marca la diferencia entre sufrir el cerro o disfrutarlo al máximo.',
    packingProgress: 'ítems listos',
    requiredTag: 'Obligatorio',
    optionalTag: 'Recomendado',
    tipsEyebrow: 'SEGURIDAD Y NORMATIVA EN TERRENO',
    tipsTitle: 'Tips Clave y Protocolo CONAF',
    tipsSub: 'Reglas esenciales de montaña y verano para cuidar tu seguridad y proteger esta Reserva de la Biósfera.',
    ctaEyebrow: 'LIDERAZGO DE CORDADA · SANTIAGO HIKING',
    ctaTitle: '¿Listo para conquistar la Ruta de Darwin?',
    ctaSub: 'Traslado privado desde Santiago, entradas CONAF, liderazgo de montaña toda la jornada, bastones, box lunch y fotografía de expedición.',
    ctaBook: 'Reservar Expedición La Campana',
    ctaWa: 'Consultar por WhatsApp con Gaz',
    printBtn: 'Guardar / Imprimir Guía',
    waText: '¡Hola Gaz! Estuve revisando la Guía de Parque Nacional La Campana (Sector Granizo) y quiero coordinar una salida.',
  },
  en: {
    back: 'Back to Santiago Hiking',
    badge: 'UNESCO BIOSPHERE RESERVE · GRANIZO SECTOR, OLMUÉ',
    heroTitle: 'La Campana National Park',
    heroSubtitle: "Official Expedition Field Guide: El Andinista Trail & Charles Darwin's Route",
    heroLead: 'Everything you need before hitting the trail: step-by-step milestones, Darwin’s 1834 story, Central Chile’s endemic flora & wildlife, CONAF park regulations, and an interactive gear checklist.',
    statAlt: 'Summit Elevation',
    statDist: 'Round-Trip Distance',
    statGain: 'Elevation Gain',
    statTime: 'Total Duration',
    modeHeading: 'Choose Your Trail Objective',
    modeSub: 'CONAF divides Granizo Sector access into two ticket types depending on the day of the week. Note: the park is CLOSED on Mondays.',
    modeMinaTitle: 'La Pronosticada Historic Mine',
    modeMinaDays: 'Tuesday to Sunday · 08:30 AM – 5:00 PM',
    modeMinaDesc: 'Ideal on weekdays or for a moderate-hard hike. Climb through native sclerophyllous forest to the 19th-century mining shafts (1,265 m) overlooking the Olmué valley.',
    modeMinaSpecs: '10 km RT (6.2 mi) · +850 m · 4.5–5.5 hrs · Granizo Sector Ticket (CLP 4,500 LOC / 9,400 INT)',
    modeSummitTitle: 'La Campana Summit (El Andinista)',
    modeSummitDays: 'Friday, Saturday, Sunday & Holidays · Entry cutoff 09:00 AM',
    modeSummitDesc: 'The ultimate Coastal Range challenge: pass the Mine, relict Santiago Oak forest, and Darwin Plaque to reach 1,880 m with simultaneous views of the Pacific Ocean and Mt. Aconcagua.',
    modeSummitSpecs: '14 km RT (8.7 mi) · +1,450 m · 7–9 hrs · Summit Trail Ticket (CLP 4,700 LOC / 8,900 INT)',
    closedAlert: 'CONAF Mandatory Rules: Park CLOSED on MONDAYS · Physical Passport or ID required at entry · Mandatory summit turnaround at 2:00 PM.',
    itineraryEyebrow: 'DOOR-TO-DOOR FULL-DAY TIMELINE',
    itineraryTitle: 'Hour-by-Hour Expedition Itinerary',
    itinerarySub: 'From hotel pick-up in Santiago, en-route stops on the way there and back, CONAF park entry/exit, to door-to-door drop-off. Automatically adapts to the trail mode selected above.',
    itineraryNote: 'Trail timings are estimates adjusted to the group’s natural pace while always honoring strict CONAF park cutoff times.',
    conciergeBannerTitle: 'Your Personalized Rope-Team Itinerary',
    conciergeHotelLabel: 'Pick-up & Drop-off',
    conciergeDateLabel: 'Confirmed Date',
    lunchEyebrow: 'TRADITIONAL CHILEAN CUISINE IN OLMUÉ · OPTIONAL',
    lunchTitle: '3 Curated Traditional Chilean Lunch Options',
    lunchSub: 'Right after exiting the park (~2:15 PM), you can choose to unwind over authentic Chilean country food before the drive back to Santiago. This restaurant stop is optional and at each participant’s own expense.',
    lunchNoStopNote: 'Prefer to eat your included cold box lunch on the mountain and head straight back? We’ll drop you off at your hotel around 4:15 PM.',
    lunchDishesLabel: 'Signature Chilean dishes:',
    lunchMapBtn: 'Open Maps',
    lunchPickBtn: 'Choose this spot',
    lunchPickedTag: 'Selected',
    lunchConfirmWa: 'Confirm lunch choice with Gaz',
    milestonesEyebrow: 'TRAIL BREAKDOWN',
    milestonesTitle: 'Mile-by-Mile Ascent Milestones',
    milestonesSub: 'From 420 m at the ranger station to the 1,880 m granite summit block—watch the forest, geology, and horizon transform.',
    guideTipLabel: 'Mountain Tip',
    darwinEyebrow: 'LIVING HISTORY · AUGUST 17, 1834',
    darwinTitle: 'Walking in Charles Darwin’s Footsteps',
    darwinP1: 'At just 25 years old during the voyage of HMS Beagle, Charles Darwin rode inland from Valparaíso through Quillota and Olmué with local huaso guides to climb Cerro La Campana.',
    darwinP2: 'On the night of August 16 he camped beside the Agua del Guanaco spring beneath a shelter of native bamboo, roasting charqui and drinking mate while spotting ship masts in Valparaíso 26 miles away as sunset turned Aconcagua pink.',
    darwinQuote: '“We spent the day on the summit, and I never knew time pass so quickly. Chile, bounded by the Andes and the Pacific, was seen as in a map.”',
    darwinSource: 'Charles Darwin — The Voyage of the Beagle (1834)',
    bioEyebrow: 'ONE OF ONLY 5 MEDITERRANEAN ECOSYSTEMS ON EARTH',
    bioTitle: 'Visual Flora & Wildlife Field Guide',
    bioSub: 'Learn how to identify Central Chile’s most iconic endemic plants and wildlife—plus the one native tree you must avoid touching.',
    filterAll: 'All Species',
    filterFlora: 'Endemic Flora',
    filterFauna: 'Native Wildlife',
    whereLabel: 'Where to spot:',
    factLabel: 'Field Note:',
    packingEyebrow: 'PACK SMART',
    packingTitle: 'Interactive Gear Checklist',
    packingSub: 'Tap each item as you pack your daypack. Showing up with the right footwear, water, and layers makes all the difference on La Campana.',
    packingProgress: 'items packed',
    requiredTag: 'Mandatory',
    optionalTag: 'Recommended',
    tipsEyebrow: 'SAFETY & CONAF REGULATIONS',
    tipsTitle: 'Essential Trail Tips & Park Rules',
    tipsSub: 'Key mountain and summer safety guidelines to keep our rope team safe and protect this UNESCO Biosphere Reserve.',
    ctaEyebrow: 'MOUNTAIN LEADERSHIP · SANTIAGO HIKING',
    ctaTitle: 'Ready to Climb Darwin’s Route?',
    ctaSub: 'Private round-trip transport from Santiago, CONAF passes, full-day mountain leadership, trekking poles, cold box lunch, and expedition photos.',
    ctaBook: 'Book La Campana Expedition',
    ctaWa: 'Chat on WhatsApp with Gaz',
    printBtn: 'Save / Print Guide',
    waText: 'Hi Gaz! I just read the La Campana National Park (Granizo) Field Guide and would love to plan an expedition.',
  },
} as const;

export default function LaCampanaGuideClient() {
  const searchParams = useSearchParams();
  const initialLang: GuideLang = searchParams.get('lang')?.toLowerCase() === 'en' ? 'en' : 'es';
  const initialMode = searchParams.get('mode')?.toLowerCase() === 'mina' ? 'mina' : 'summit';
  const customHotel = searchParams.get('hotel')?.trim() || '';
  const customDate = searchParams.get('date')?.trim() || '';

  const [lang, setLang] = useState<GuideLang>(initialLang);
  const [routeMode, setRouteMode] = useState<'summit' | 'mina'>(initialMode);
  const [speciesFilter, setSpeciesFilter] = useState<'all' | 'flora' | 'fauna'>('all');
  const [checkedGear, setCheckedGear] = useState<Record<string, boolean>>({});
  const [selectedRestaurant, setSelectedRestaurant] = useState<string>('che-fabian');

  useEffect(() => {
    const q = searchParams.get('lang')?.toLowerCase();
    if (q === 'en' || q === 'es') setLang(q);
    const m = searchParams.get('mode')?.toLowerCase();
    if (m === 'mina' || m === 'summit') setRouteMode(m);
  }, [searchParams]);

  const t = COPY[lang];

  const toggleGear = (id: string) => {
    setCheckedGear(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const packedCount = Object.values(checkedGear).filter(Boolean).length;

  const visibleSpecies = SPECIES.filter(s => speciesFilter === 'all' || s.category === speciesFilter);
  const visibleMilestones = routeMode === 'mina' ? MILESTONES.slice(0, 2) : MILESTONES;
  const itineraryStops = ITINERARY_BY_MODE[routeMode];

  const renderTipIcon = (icon: string) => {
    const cls = 'w-5 h-5 text-amber-400 shrink-0';
    switch (icon) {
      case 'flame': return <Flame className="w-5 h-5 text-rose-400 shrink-0" />;
      case 'droplets': return <Droplets className="w-5 h-5 text-sky-400 shrink-0" />;
      case 'signal': return <Radio className={cls} />;
      case 'leaf': return <Leaf className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'shield': return <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />;
      default: return <Mountain className={cls} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0a09] text-stone-100 font-sans selection:bg-amber-500/30">
      {/* ── STICKY TOP BAR WITH INSTANT ES / EN TOGGLE ── */}
      <header className="sticky top-0 z-50 bg-[#0b0a09]/85 backdrop-blur-xl border-b border-white/10 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              src="/logotipo blanco.png"
              alt="Santiago Hiking"
              width={190}
              height={44}
              className="h-7 sm:h-9 w-auto object-contain group-hover:opacity-90 transition-opacity"
              priority
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher ES / EN */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-1 rounded-full bg-stone-900 border border-white/15 font-mono text-[11px] font-bold"
            >
              <button
                type="button"
                onClick={() => setLang('es')}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                  lang === 'es'
                    ? 'bg-amber-400 text-stone-950 shadow'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                <Globe className="w-3 h-3" /> ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                  lang === 'en'
                    ? 'bg-amber-400 text-stone-950 shadow'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-stone-300 transition-colors cursor-pointer"
              title={t.printBtn}
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section className="relative min-h-[78vh] flex items-end overflow-hidden border-b border-white/10">
        <Image
          src="/images/la-campana/cumbre-hero.jpg"
          alt="Parque Nacional La Campana Summit Panorama"
          fill
          priority
          className="object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/55 to-black/30" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 pt-28 pb-12 sm:pb-16 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-md">
            <Compass className="w-3.5 h-3.5" />
            {t.badge}
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white leading-[1.02] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
              {t.heroTitle}
            </h1>
            <p className="text-lg sm:text-2xl font-semibold text-amber-400 tracking-tight">
              {t.heroSubtitle}
            </p>
            <p className="text-sm sm:text-base text-stone-200/90 font-light leading-relaxed max-w-2xl">
              {t.heroLead}
            </p>
          </div>

          {/* Key Telemetry Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 max-w-4xl">
            <div className="rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-amber-400 mb-1">
                <Mountain className="w-3.5 h-3.5" /> {t.statAlt}
              </div>
              <p className="text-xl sm:text-2xl font-black font-mono text-white">1.880 m</p>
              <p className="text-[11px] text-stone-400 font-mono">6,168 ft</p>
            </div>
            <div className="rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-amber-400 mb-1">
                <MapPin className="w-3.5 h-3.5" /> {t.statDist}
              </div>
              <p className="text-xl sm:text-2xl font-black font-mono text-white">10 – 14 km</p>
              <p className="text-[11px] text-stone-400 font-mono">6.2 – 8.7 mi</p>
            </div>
            <div className="rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-amber-400 mb-1">
                <TrendingUp className="w-3.5 h-3.5" /> {t.statGain}
              </div>
              <p className="text-xl sm:text-2xl font-black font-mono text-white">+850 / +1.450 m</p>
              <p className="text-[11px] text-stone-400 font-mono">2,790 / 4,750 ft</p>
            </div>
            <div className="rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-amber-400 mb-1">
                <Clock className="w-3.5 h-3.5" /> {t.statTime}
              </div>
              <p className="text-xl sm:text-2xl font-black font-mono text-white">4,5 – 9 hrs</p>
              <p className="text-[11px] text-stone-400 font-mono">Full Day</p>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-20">

        {/* ── 1. ROUTE OBJECTIVE SELECTOR & CONAF RULES ── */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" /> CONAF · SECTOR GRANIZO
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {t.modeHeading}
            </h2>
            <p className="text-sm text-stone-400 max-w-3xl leading-relaxed">{t.modeSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setRouteMode('summit')}
              className={`text-left p-6 rounded-2xl border transition-all cursor-pointer ${
                routeMode === 'summit'
                  ? 'bg-amber-400/10 border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.15)]'
                  : 'bg-stone-900/60 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                  {t.modeSummitDays}
                </span>
                {routeMode === 'summit' && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 font-mono text-[10px] font-black uppercase">
                    {lang === 'es' ? 'Viendo' : 'Viewing'}
                  </span>
                )}
              </div>
              <h3 className="text-xl font-black text-white uppercase mb-2">{t.modeSummitTitle}</h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-4">{t.modeSummitDesc}</p>
              <p className="text-[11px] font-mono text-amber-300/90 border-t border-white/10 pt-3">
                {t.modeSummitSpecs}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRouteMode('mina')}
              className={`text-left p-6 rounded-2xl border transition-all cursor-pointer ${
                routeMode === 'mina'
                  ? 'bg-amber-400/10 border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.15)]'
                  : 'bg-stone-900/60 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                  {t.modeMinaDays}
                </span>
                {routeMode === 'mina' && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 font-mono text-[10px] font-black uppercase">
                    {lang === 'es' ? 'Viendo' : 'Viewing'}
                  </span>
                )}
              </div>
              <h3 className="text-xl font-black text-white uppercase mb-2">{t.modeMinaTitle}</h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-4">{t.modeMinaDesc}</p>
              <p className="text-[11px] font-mono text-emerald-300/90 border-t border-white/10 pt-3">
                {t.modeMinaSpecs}
              </p>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-xs sm:text-sm text-rose-200">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{t.closedAlert}</p>
          </div>
        </section>

        {/* ── 1B. FULL-DAY DOOR-TO-DOOR ITINERARY (HOUR BY HOUR) ── */}
        <section id="itinerario" className="space-y-8">
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" /> {t.itineraryEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {t.itineraryTitle}
            </h2>
            <p className="text-sm text-stone-400 max-w-3xl leading-relaxed">{t.itinerarySub}</p>
          </div>

          {(customHotel || customDate) && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-400/15 via-amber-500/5 to-stone-900 border border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-300 font-bold block">
                  ✦ {t.conciergeBannerTitle}
                </span>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  {customDate && (
                    <span className="inline-flex items-center gap-1.5 font-bold text-white">
                      <Calendar className="w-4 h-4 text-amber-400" />
                      <span className="text-stone-400 font-normal">{t.conciergeDateLabel}:</span> {customDate}
                    </span>
                  )}
                  {customHotel && (
                    <span className="inline-flex items-center gap-1.5 font-bold text-white">
                      <Building2 className="w-4 h-4 text-amber-400" />
                      <span className="text-stone-400 font-normal">{t.conciergeHotelLabel}:</span> {customHotel}
                    </span>
                  )}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold self-start sm:self-center">
                {routeMode === 'mina' ? '06:30 → 18:00 hrs' : '06:00 → 19:15 hrs'}
              </span>
            </div>
          )}

          <div className="relative pl-6 sm:pl-8 border-l-2 border-amber-400/25 space-y-4">
            {itineraryStops.map((stop, idx) => {
              const phaseStyle =
                stop.phase === 'transport'
                  ? { dot: 'bg-sky-400 text-stone-950', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30', Icon: Car }
                  : stop.phase === 'park'
                  ? { dot: 'bg-emerald-400 text-stone-950', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', Icon: Flag }
                  : stop.phase === 'break'
                  ? { dot: 'bg-purple-400 text-stone-950', badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30', Icon: Sparkles }
                  : { dot: 'bg-amber-400 text-stone-950', badge: 'bg-amber-400/15 text-amber-300 border-amber-400/30', Icon: Mountain };
              const PhaseIcon = phaseStyle.Icon;

              const isHotelStop = stop.phase === 'transport' && Boolean(customHotel);
              const displayLocation = isHotelStop ? `${customHotel} (${stop.time} hrs)` : stop.location[lang];

              return (
                <div
                  key={`${routeMode}-${idx}`}
                  className="relative rounded-2xl bg-stone-900/70 border border-white/10 hover:border-amber-400/30 p-4 sm:p-5 transition-colors"
                >
                  <span className={`absolute -left-[35px] sm:-left-[43px] top-5 w-6 h-6 rounded-full flex items-center justify-center shadow ${phaseStyle.dot}`}>
                    <PhaseIcon className="w-3.5 h-3.5" />
                  </span>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`px-2.5 py-0.5 rounded-full border font-mono text-xs font-black ${phaseStyle.badge}`}>
                        {stop.time} hrs
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-white">
                        {stop.title[lang]}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono text-stone-400 flex items-center gap-1 shrink-0">
                      <MapPin className="w-3 h-3 text-amber-400/80" /> {displayLocation}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
                    {stop.detail[lang]}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="text-xs font-mono text-stone-500 italic">{t.itineraryNote}</p>
        </section>

        {/* ── 1C. 3 CURATED TRADITIONAL CHILEAN RESTAURANTS (OPTIONAL SELF-PAID LUNCH) ── */}
        <section id="almuerzo" className="space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
              <UtensilsCrossed className="w-3.5 h-3.5" /> {t.lunchEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {t.lunchTitle}
            </h2>
            <p className="text-sm text-stone-400 max-w-3xl leading-relaxed">{t.lunchSub}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {CHILEAN_RESTAURANTS.map(rest => {
              const isSelected = selectedRestaurant === rest.id;
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rest.mapsQuery)}`;
              return (
                <article
                  key={rest.id}
                  onClick={() => setSelectedRestaurant(rest.id)}
                  className={`rounded-3xl p-6 border flex flex-col justify-between gap-5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/[0.08] border-amber-400 shadow-[0_0_28px_rgba(245,158,11,0.14)]'
                      : 'bg-stone-900/75 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                        {rest.badge[lang]}
                      </span>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold">
                          ✓ {t.lunchPickedTag}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-black text-white leading-tight">{rest.name}</h3>
                      <p className="text-xs font-mono text-stone-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-400 shrink-0" /> {rest.address}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                      <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-emerald-300">
                        {rest.distanceFromGate[lang]}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-stone-300">
                        {rest.priceRange}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
                      {rest.vibe[lang]}
                    </p>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                        {t.lunchDishesLabel}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {rest.signatureDishes[lang].map(dish => (
                          <span
                            key={dish}
                            className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[11px] text-stone-200"
                          >
                            {dish}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-white/10">
                    <div className="text-[11px] font-mono text-stone-400 space-y-1">
                      <p className="text-stone-300">🕒 {rest.hours[lang]}</p>
                      <p className="text-amber-200/80">{rest.note[lang]}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-stone-200 font-mono text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-amber-400" /> {t.lunchMapBtn}
                      </a>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setSelectedRestaurant(rest.id);
                        }}
                        className={`flex-1 py-2 px-3 rounded-xl font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/30'
                        }`}
                      >
                        {isSelected ? `✓ ${t.lunchPickedTag}` : t.lunchPickBtn}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-stone-900/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-stone-300 leading-relaxed max-w-2xl">
              💡 {t.lunchNoStopNote}
            </p>
            {(() => {
              const picked = CHILEAN_RESTAURANTS.find(r => r.id === selectedRestaurant) || CHILEAN_RESTAURANTS[0];
              const msg =
                lang === 'es'
                  ? `¡Hola Gaz! Para nuestra salida a Parque Nacional La Campana${customDate ? ` (${customDate})` : ''} nos gustaría la opción de almuerzo típico en *${picked.name}*.`
                  : `Hi Gaz! For our La Campana National Park hike${customDate ? ` (${customDate})` : ''}, we’d love the optional Chilean lunch stop at *${picked.name}*.`;
              return (
                <a
                  href={`https://wa.me/56984021940?text=${encodeURIComponent(msg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white font-mono text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors print:hidden"
                >
                  <MessageCircle className="w-4 h-4" /> {t.lunchConfirmWa}
                </a>
              );
            })()}
          </div>
        </section>

        {/* ── 2. VISUAL TRAIL MILESTONES ── */}
        <section className="space-y-8">
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
              <Mountain className="w-3.5 h-3.5" /> {t.milestonesEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {t.milestonesTitle}
            </h2>
            <p className="text-sm text-stone-400 max-w-2xl">{t.milestonesSub}</p>
          </div>

          <div className="space-y-6">
            {visibleMilestones.map((m, idx) => (
              <article
                key={m.id}
                className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-stone-900/70 border border-white/10 hover:border-amber-400/30 transition-colors"
              >
                <div className="relative lg:col-span-5 min-h-[230px] sm:min-h-[270px]">
                  <Image
                    src={m.image}
                    alt={m.title[lang]}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-amber-400 text-stone-950 font-mono font-black text-sm flex items-center justify-center shadow-lg">
                      {idx + 1}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 font-mono text-xs font-bold text-white">
                      {m.altitude} · {m.distance}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                        {m.tag[lang]}
                      </span>
                      <span className="text-xs font-mono text-stone-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400/80" /> {m.timeFromStart}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                      {m.title[lang]}
                    </h3>
                    <p className="text-sm text-stone-300 leading-relaxed font-light">
                      {m.description[lang]}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-400/20 text-xs text-amber-100 leading-relaxed">
                    <strong className="text-amber-400 font-mono uppercase tracking-wider mr-1.5">
                      ⚡ {t.guideTipLabel}:
                    </strong>
                    {m.guideTip[lang]}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── 3. CHARLES DARWIN STORYTELLING FEATURE ── */}
        <section className="rounded-3xl overflow-hidden bg-gradient-to-br from-stone-900 via-[#15120e] to-stone-950 border border-amber-500/25 p-6 sm:p-10 md:p-12 space-y-6 relative">
          <div className="space-y-2 max-w-3xl">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> {t.darwinEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {t.darwinTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm sm:text-base text-stone-300 font-light leading-relaxed">
            <p>{t.darwinP1}</p>
            <p>{t.darwinP2}</p>
          </div>

          <blockquote className="p-6 rounded-2xl bg-black/50 border-l-4 border-amber-400 space-y-2">
            <p className="text-base sm:text-xl italic text-white font-medium leading-relaxed">
              {t.darwinQuote}
            </p>
            <footer className="text-xs font-mono text-amber-400/90 uppercase tracking-wider">
              — {t.darwinSource}
            </footer>
          </blockquote>
        </section>

        {/* ── 4. VISUAL FLORA & FAUNA FIELD GUIDE ── */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-400 font-bold flex items-center gap-2">
                <TreePine className="w-4 h-4" /> {t.bioEyebrow}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
                {t.bioTitle}
              </h2>
              <p className="text-sm text-stone-400 max-w-2xl">{t.bioSub}</p>
            </div>

            {/* Category Filter Pills */}
            <div className="inline-flex p-1 rounded-xl bg-stone-900 border border-white/10 font-mono text-xs font-bold shrink-0 self-start">
              {(['all', 'flora', 'fauna'] as const).map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSpeciesFilter(cat)}
                  className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                    speciesFilter === cat
                      ? 'bg-amber-400 text-stone-950'
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {cat === 'all' ? t.filterAll : cat === 'flora' ? t.filterFlora : t.filterFauna}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleSpecies.map(sp => {
              const badgeColors =
                sp.badgeType === 'warning'
                  ? 'bg-rose-500/90 text-white border-rose-400'
                  : sp.badgeType === 'endangered'
                  ? 'bg-amber-400/95 text-stone-950 border-amber-300'
                  : sp.badgeType === 'endemic'
                  ? 'bg-emerald-500/90 text-stone-950 border-emerald-400'
                  : 'bg-sky-500/90 text-stone-950 border-sky-400';

              return (
                <article
                  key={sp.id}
                  className="rounded-3xl overflow-hidden bg-stone-900/80 border border-white/10 flex flex-col justify-between group hover:border-amber-400/40 transition-all"
                >
                  <div>
                    <div className="relative h-52 overflow-hidden">
                      <Image
                        src={sp.image}
                        alt={sp.name[lang]}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-black/25" />
                      <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider border shadow ${badgeColors}`}>
                        {sp.badge[lang]}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="text-lg font-black text-white leading-tight">{sp.name[lang]}</h3>
                        <p className="text-xs italic text-amber-400/90 font-serif mt-0.5">{sp.scientificName}</p>
                      </div>

                      <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
                        {sp.summary[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 space-y-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-stone-300">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 block mb-0.5 flex items-center gap-1">
                        <Binoculars className="w-3 h-3 text-amber-400" /> {t.whereLabel}
                      </span>
                      <span className="font-medium text-stone-200">{sp.whereToSpot[lang]}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-400/[0.06] border border-amber-400/15 text-stone-300 leading-relaxed">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400 font-bold block mb-0.5">
                        {t.factLabel}
                      </span>
                      {sp.funFact[lang]}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ── 5. INTERACTIVE PACKING CHECKLIST ── */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" /> {t.packingEyebrow}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
                {t.packingTitle}
              </h2>
              <p className="text-sm text-stone-400 max-w-2xl">{t.packingSub}</p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-stone-900 border border-amber-400/30 font-mono text-xs font-bold text-amber-300 shrink-0 self-start">
              {packedCount} / {PACKING_ITEMS.length} {t.packingProgress}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PACKING_ITEMS.map(item => {
              const isChecked = Boolean(checkedGear[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleGear(item.id)}
                  className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                    isChecked
                      ? 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-stone-900/60 border-white/10 hover:border-amber-400/40'
                  }`}
                >
                  {isChecked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-stone-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-sm font-bold ${isChecked ? 'line-through text-emerald-200' : 'text-white'}`}>
                        {item.label[lang]}
                      </span>
                      <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full font-bold ${
                        item.required
                          ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                          : 'bg-white/5 text-stone-400 border border-white/10'
                      }`}>
                        {item.required ? t.requiredTag : t.optionalTag}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 font-light leading-relaxed">
                      {item.detail[lang]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── 6. ESSENTIAL SAFETY TIPS & CONAF PROTOCOL ── */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5" /> {t.tipsEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {t.tipsTitle}
            </h2>
            <p className="text-sm text-stone-400 max-w-2xl">{t.tipsSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SAFETY_TIPS.map((tip, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-stone-900/70 border border-white/10 space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  {renderTipIcon(tip.icon)}
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight">
                    {tip.title[lang]}
                  </h3>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed font-light">
                  {tip.body[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 7. FINAL CTA ── */}
        <section className="rounded-3xl bg-gradient-to-r from-amber-500/15 via-stone-900 to-stone-950 border border-amber-400/30 p-8 sm:p-12 text-center space-y-5 print:hidden">
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-amber-400 font-bold block">
            {t.ctaEyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-white tracking-tight">
            {t.ctaTitle}
          </h2>
          <p className="text-sm text-stone-300 max-w-2xl mx-auto font-light leading-relaxed">
            {t.ctaSub}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/reservar?adventure=1350726b-dfe4-4bb3-a324-9d6b42ff5eda"
              className="w-full sm:w-auto px-7 py-4 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-mono font-black text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(245,158,11,0.3)]"
            >
              {t.ctaBook} <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`https://wa.me/56984021940?text=${encodeURIComponent(t.waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#25D366] hover:bg-[#1ebd5a] text-white font-mono font-bold text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-all"
            >
              <MessageCircle className="w-4 h-4" /> {t.ctaWa}
            </a>
          </div>
        </section>

      </main>
    </div>
  );
}
