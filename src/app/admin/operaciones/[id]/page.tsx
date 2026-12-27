import React from 'react';
import { createClient } from '@supabase/supabase-js';
import { Mountain, ArrowLeft, ShieldAlert, HeartPulse, Phone, CheckCircle2, AlertTriangle, FileText, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { parseSocorroAndinoProfile, isSocorroAndinoComplete } from '@/lib/socorro-andino';
import { SendAllCordadaButton, MemberEmailAction } from './CordadaEmailControls';

export const dynamic = 'force-dynamic';

function getAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

export default async function ManifiestoPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = getAdminClient();

    // 1. Obtener los datos de la salida
    const { data: departure } = await supabase
        .from('agenda_departures')
        .select('*, adventures_catalog(title, max_pax)')
        .eq('id', id)
        .single();

    if (!departure) {
        return <div className="p-12 text-white">Salida no encontrada.</div>;
    }

    // 2. Obtener los pasajeros confirmados/pagados (excluyendo intentos rechazados/cancelados)
    const { data: bookings } = await supabase
        .from('bookings')
        .select(`
            id,
            route_requested,
            total_price,
            amount_paid,
            payment_status,
            status,
            waiver_signed,
            waiver_signed_at,
            crm_adventurers (
                id, first_name, last_name, phone, email,
                allergies, severe_allergies, blood_type, medical_conditions,
                emergency_contact_name, emergency_contact_phone, mountain_experience_level
            )
        `)
        .eq('departure_id', id)
        .in('payment_status', ['paid', 'approved', 'partial'])
        .neq('status', 'cancelled')
        .order('created_at', { ascending: true });

    const dateStr = new Date(`${departure.start_date}T12:00:00Z`).toLocaleDateString('es-ES', {
        timeZone: 'UTC',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
    const passengers = bookings || [];

    // 3. Consultar historial real de correos Expedition Pass enviados en notification_logs
    const { data: emailLogs } = await supabase
        .from('notification_logs')
        .select('id, type, template, status, sent_at')
        .eq('type', 'email_expedition_pass')
        .eq('status', 'sent')
        .order('sent_at', { ascending: false })
        .limit(200);

    const emailLogByBooking = new Map<string, { sent_at: string; to: string }>();
    for (const log of emailLogs || []) {
        // template format: "expedition_ticket|<bookingId>|<email>|<name>"
        const parts = (log.template || '').split('|');
        const bkId = parts[1];
        const toAddr = parts[2];
        if (bkId && !emailLogByBooking.has(bkId)) {
            emailLogByBooking.set(bkId, { sent_at: log.sent_at, to: toAddr || '' });
        }
    }

    const totalCsaComplete = passengers.filter((p: any) => {
        const adv = Array.isArray(p.crm_adventurers) ? p.crm_adventurers[0] : p.crm_adventurers;
        return Boolean(p.waiver_signed) && isSocorroAndinoComplete(adv?.medical_conditions);
    }).length;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.santiagohiking.com';

    return (
        <div className="min-h-screen gaz-premium-body bg-stone-950 text-slate-200 p-6 md:p-12 font-sans">
            <div className="max-w-5xl mx-auto space-y-8">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/10">
                    <div>
                        <Link href="/admin/operaciones" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-bold tracking-widest uppercase mb-4">
                            <ArrowLeft className="w-4 h-4" /> Volver al Dashboard
                        </Link>
                        <h1 className="text-3xl md:text-4xl font-editorial font-bold text-white mb-2">
                            Manifiesto CSA: <span className="text-amber-500 italic">{departure.adventures_catalog?.title}</span>
                        </h1>
                        <p className="text-slate-400 font-light flex items-center gap-2 capitalize">
                            <Mountain className="w-4 h-4" /> {dateStr}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                        <div className="text-right bg-black/40 p-4 rounded-xl border border-white/5">
                            <p className="text-[10px] uppercase text-slate-500 font-bold">Fichas Socorro Andino</p>
                            <p className={`text-2xl font-bold ${totalCsaComplete === passengers.length && passengers.length > 0 ? 'text-green-500' : 'text-amber-500'}`}>
                                {totalCsaComplete} <span className="text-sm text-slate-500">/ {passengers.length}</span>
                            </p>
                        </div>
                        <SendAllCordadaButton departureId={id} />
                    </div>
                </header>

                <div className="space-y-4">
                    <h2 className="text-lg font-bold text-white uppercase tracking-widest">
                        Integrantes de Cordada ({passengers.length}) · {Math.max(Number(departure.current_pax || 0), passengers.length)} Pax Totales
                    </h2>

                    {passengers.length === 0 ? (
                        <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl glass-panel">
                            <p className="text-slate-500">Aún no hay reservas registradas para esta salida.</p>
                        </div>
                    ) : (
                        passengers.map((booking: any, index: number) => {
                            const adv = Array.isArray(booking.crm_adventurers) ? booking.crm_adventurers[0] : booking.crm_adventurers;
                            if (!adv) return null;

                            const csa = parseSocorroAndinoProfile(adv.medical_conditions);
                            const csaComplete = Boolean(booking.waiver_signed) && isSocorroAndinoComplete(adv.medical_conditions);
                            const checkInUrl = `${siteUrl}/check-in/${booking.id}`;

                            return (
                                <div key={booking.id} className={`glass-panel border-l-4 rounded-2xl p-6 ${csaComplete ? 'border-l-green-500 border-white/5' : 'border-l-amber-500 border-white/5'}`}>
                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                        {/* Info Pasajero */}
                                        <div className="flex-1 space-y-1">
                                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                                <span className="bg-white/10 text-slate-300 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">{index + 1}</span>
                                                <h3 className="text-xl font-bold text-white">{adv.first_name} {adv.last_name}</h3>
                                                {booking.payment_status === 'paid' || booking.payment_status === 'approved' ? (
                                                    <span className="text-[10px] uppercase tracking-wider font-bold bg-green-500/20 text-green-400 px-2 py-1 rounded-md border border-green-500/20">
                                                        {Number(booking.amount_paid) > 0 ? `Pagado $${Number(booking.amount_paid).toLocaleString('es-CL')}` : 'Cupo Incluido'}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] uppercase tracking-wider font-bold bg-amber-500/20 text-amber-500 px-2 py-1 rounded-md border border-amber-500/20">Abono / Pendiente</span>
                                                )}
                                            </div>
                                            <p className="text-sm text-slate-400 flex items-center gap-2">
                                                <Phone className="w-3 h-3" /> {adv.phone || 'Sin teléfono'} {adv.email && !adv.email.endsWith('@cordada.santiagohiking.com') ? `· ${adv.email}` : ''}
                                            </p>
                                            {booking.route_requested && (
                                                <p className="text-xs text-amber-400/90 mt-1">{booking.route_requested}</p>
                                            )}
                                        </div>

                                        {/* Estado Ficha Socorro Andino */}
                                        <div className="md:w-72">
                                            {csaComplete ? (
                                                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 flex gap-3">
                                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                                                    <div>
                                                        <p className="text-xs font-bold text-green-400 uppercase tracking-wider">Ficha CSA Completa</p>
                                                        {booking.waiver_signed_at && (
                                                            <p className="text-[10px] text-green-500/70 mt-0.5">
                                                                Firmado: {new Date(booking.waiver_signed_at).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })}
                                                            </p>
                                                        )}
                                                        <Link href={`/check-in/${booking.id}`} className="text-[10px] text-slate-300 underline mt-1 inline-block hover:text-white">
                                                            Ver / Editar Ficha
                                                        </Link>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex gap-3">
                                                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                                                    <div className="space-y-1.5">
                                                        <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Falta Ficha Socorro Andino</p>
                                                        <p className="text-[10px] text-slate-400 break-all font-mono">{checkInUrl}</p>
                                                        <Link
                                                            href={`/check-in/${booking.id}`}
                                                            className="text-[10px] text-black bg-amber-500 hover:bg-amber-400 px-2.5 py-1 rounded transition-colors font-bold inline-flex items-center gap-1"
                                                        >
                                                            Abrir Formulario CSA <FileText className="w-3 h-3" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Ficha Completa Socorro Andino (siempre visible con lo que ya esté cargado) */}
                                    <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {/* Bloque 1: Datos Personales & Antropométricos CSA */}
                                        <div className="space-y-2.5">
                                            <div className="flex items-center gap-2 text-sky-400">
                                                <UserCheck className="w-4 h-4" />
                                                <h4 className="text-xs font-bold uppercase tracking-widest">Registro Socorro Andino</h4>
                                            </div>
                                            <div className="bg-black/30 rounded-xl p-4 border border-white/5 space-y-1.5 text-xs">
                                                <p><span className="text-slate-500">RUT/Pasaporte:</span> <span className="font-bold text-white">{csa.rut || 'Pendiente'}</span></p>
                                                <p><span className="text-slate-500">Fecha Nac.:</span> <span className="font-bold text-white">{csa.birth_date || 'Pendiente'}</span></p>
                                                <p><span className="text-slate-500">Nacionalidad:</span> <span className="font-bold text-white">{csa.nationality || 'Pendiente'}</span></p>
                                                <p><span className="text-slate-500">Peso / Estatura:</span> <span className="font-bold text-amber-300">{csa.weight_kg ? `${csa.weight_kg} kg` : 'Pendiente'} / {csa.height_cm ? `${csa.height_cm} cm` : 'Pendiente'}</span></p>
                                                <p><span className="text-slate-500">Previsión/Seguro:</span> <span className="font-bold text-white">{csa.health_insurance || 'Pendiente'}</span></p>
                                                {csa.address_or_lodging && (
                                                    <p><span className="text-slate-500">Alojamiento:</span> <span className="text-slate-200">{csa.address_or_lodging}</span></p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Bloque 2: Ficha Médica Clínica */}
                                        <div className="space-y-2.5">
                                            <div className="flex items-center gap-2 text-red-400">
                                                <HeartPulse className="w-4 h-4" />
                                                <h4 className="text-xs font-bold uppercase tracking-widest">Ficha Médica</h4>
                                            </div>
                                            <div className="bg-black/30 rounded-xl p-4 border border-white/5 space-y-1.5 text-xs">
                                                <p><span className="text-slate-500">Grupo Sanguíneo:</span> <span className="font-bold text-emerald-400">{adv.blood_type || 'No especificado'}</span></p>
                                                <p><span className="text-slate-500">Alergias:</span> <span className="font-bold text-white">{adv.allergies || adv.severe_allergies || 'Ninguna'}</span></p>
                                                <p><span className="text-slate-500">Patologías:</span> <span className="text-slate-200">{csa.chronic_conditions || 'Ninguna'}</span></p>
                                                <p><span className="text-slate-500">Medicamentos:</span> <span className="text-slate-200">{csa.medications || 'Ninguno'}</span></p>
                                                <p><span className="text-slate-500">Lesiones/Cirugías:</span> <span className="text-slate-200">{csa.surgeries_or_injuries || 'Ninguna'}</span></p>
                                                <p><span className="text-slate-500">Mal de Altura:</span> <span className="text-slate-200">{csa.altitude_sickness_history || 'No'}</span></p>
                                            </div>
                                        </div>

                                        {/* Bloque 3: Contacto de Emergencia */}
                                        <div className="space-y-2.5">
                                            <div className="flex items-center gap-2 text-amber-500">
                                                <ShieldAlert className="w-4 h-4" />
                                                <h4 className="text-xs font-bold uppercase tracking-widest">Emergencia</h4>
                                            </div>
                                            <div className="bg-black/30 rounded-xl p-4 border border-white/5 space-y-1.5 text-xs">
                                                <p><span className="text-slate-500">Contacto:</span> <span className="font-bold text-white">{adv.emergency_contact_name || 'No ingresado'}</span></p>
                                                <p><span className="text-slate-500">Teléfono:</span> <span className="font-bold text-white">{adv.emergency_contact_phone || 'No ingresado'}</span></p>
                                                <p><span className="text-slate-500">Experiencia:</span> <span className="text-slate-200">{adv.mountain_experience_level || 'Principiante'}</span></p>
                                                <p><span className="text-slate-500">Restr. Alimentarias:</span> <span className="text-slate-200">{csa.dietary_restrictions || 'Ninguna'}</span></p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Estado de Correo Expedition Pass + Botón de Envío / Reenvío por Integrante */}
                                    <MemberEmailAction
                                        bookingId={booking.id}
                                        departureId={id}
                                        currentEmail={adv.email}
                                        lastSentAt={emailLogByBooking.get(booking.id)?.sent_at || null}
                                        lastSentTo={emailLogByBooking.get(booking.id)?.to || null}
                                    />
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
