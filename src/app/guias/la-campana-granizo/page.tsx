import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import LaCampanaGuideClient from './LaCampanaGuideClient';

export const metadata: Metadata = {
  title: 'Guía Oficial Parque Nacional La Campana (Sector Granizo) · ES/EN | Santiago Hiking',
  description:
    'Guía completa bilingüe (Español / English) del Sendero El Andinista y Ruta de Charles Darwin en Parque Nacional La Campana: hitos, flora y fauna endémica, normativa CONAF y checklist de equipo.',
  alternates: {
    canonical: 'https://www.santiagohiking.com/guias/la-campana-granizo',
  },
  openGraph: {
    title: 'La Campana National Park (Granizo Sector) · Official Field Guide ES/EN',
    description:
      'Trail milestones, Charles Darwin 1834 route, endemic flora & wildlife photo guide, CONAF rules and interactive packing checklist.',
    images: [{ url: '/images/la-campana/cumbre-hero.jpg' }],
    type: 'article',
    siteName: 'Santiago Hiking',
  },
};

export default function LaCampanaGuidePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0b0a09] flex items-center justify-center text-amber-400 font-mono text-xs uppercase tracking-widest">
          Cargando Guía La Campana...
        </div>
      }
    >
      <LaCampanaGuideClient />
    </Suspense>
  );
}
