'use client';

import { useState } from 'react';
import {
    ShieldCheck, HeartPulse, Phone, AlertTriangle, CheckCircle2,
    Loader2, UserCheck, MessageCircle, Scale, FileHeart, Edit3
} from 'lucide-react';
import { saveCheckInDetails } from '../actions';
import { parseSocorroAndinoProfile, isSocorroAndinoComplete } from '@/lib/socorro-andino';
import Link from 'next/link';

function splitEmergencyContact(raw?: string | null): { name: string; relationship: string } {
    if (!raw) return { name: '', relationship: 'Familiar directo' };
    const match = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (match) {
        return { name: match[1].trim(), relationship: match[2].trim() };
    }
    return { name: raw.trim(), relationship: 'Familiar directo' };
}

export default function CheckInClient({ booking }: { booking: any }) {
    const adv = booking?.crm_adventurers || {};
    const title = booking?.agenda_departures?.adventures_catalog?.title || 'Expedición Cordillera de los Andes';
    const existingCsa = parseSocorroAndinoProfile(adv.medical_conditions);
    const parsedEmergency = splitEmergencyContact(adv.emergency_contact_name);
    const hasCompleteCsa = Boolean(booking?.waiver_signed) && isSocorroAndinoComplete(adv.medical_conditions);
    const isPlaceholderEmail = Boolean(adv.email && adv.email.endsWith('@cordada.santiagohiking.com'));

    let formattedDate = 'Fecha coordinada con el líder de cordada';
    if (booking?.agenda_departures?.start_date) {
        try {
            formattedDate = new Date(`${booking.agenda_departures.start_date}T12:00:00Z`).toLocaleDateString('es-CL', {
                timeZone: 'UTC',
                weekday: 'long',
                day: 'numeric',
                month: 'long'
            });
        } catch (_) {}
    }

    const [form, setForm] = useState({
        first_name: adv.first_name || '',
        last_name: adv.last_name || '',
        email: isPlaceholderEmail ? '' : (adv.email || ''),
        phone: adv.phone || '',
        rut: existingCsa.rut || '',
        birth_date: existingCsa.birth_date || '',
        nationality: existingCsa.nationality || '',
        sex: existingCsa.sex || '',
        weight_kg: existingCsa.weight_kg || '',
        height_cm: existingCsa.height_cm || '',
        address_or_lodging: existingCsa.address_or_lodging || '',
        health_insurance: existingCsa.health_insurance || '',
        emergency_contact_name: parsedEmergency.name,
        emergency_contact_phone: adv.emergency_contact_phone || '',
        emergency_relationship: parsedEmergency.relationship,
        blood_type: adv.blood_type || 'O+',
        allergies: adv.allergies || adv.severe_allergies || 'Ninguna',
        medical_conditions: existingCsa.chronic_conditions || 'Ninguna',
        medications: existingCsa.medications || 'Ninguno',
        surgeries_or_injuries: existingCsa.surgeries_or_injuries || 'Ninguna',
        altitude_sickness_history: existingCsa.altitude_sickness_history || 'No',
        dietary_restrictions: existingCsa.dietary_restrictions || 'Ninguna',
        mountain_experience_level: adv.mountain_experience_level || 'Principiante',
    });

    const [accepted, setAccepted] = useState(Boolean(booking?.waiver_signed));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDone, setIsDone] = useState(hasCompleteCsa);
    const [touched, setTouched] = useState(false);

    const isNameValid = form.first_name.trim().length >= 2 && form.last_name.trim().length >= 2;
    const isRutValid = form.rut.trim().length >= 4;
    const isBirthDateValid = form.birth_date.trim().length >= 4;
    const isNationalityValid = form.nationality.trim().length >= 2;
    const isWeightValid = Number(form.weight_kg) >= 25 && Number(form.weight_kg) <= 250;
    const isHeightValid = Number(form.height_cm) >= 100 && Number(form.height_cm) <= 230;
    const isInsuranceValid = form.health_insurance.trim().length >= 2;
    const isContactNameValid = form.emergency_contact_name.trim().length >= 3;
    const isContactPhoneValid = form.emergency_contact_phone.replace(/\D/g, '').length >= 8;

    const canSubmit =
        isNameValid &&
        isRutValid &&
        isBirthDateValid &&
        isNationalityValid &&
        isWeightValid &&
        isHeightValid &&
        isInsuranceValid &&
        isContactNameValid &&
        isContactPhoneValid &&
        accepted;

    const handleSubmit = async () => {
        setTouched(true);
        if (!canSubmit) {
            alert('Por favor completa todos los campos obligatorios (*) de la Ficha Socorro Andino (RUT/Pasaporte, fecha de nacimiento, nacionalidad, peso, estatura, previsión/seguro, contacto de emergencia y aceptación del waiver).');
            return;
        }

        setIsSubmitting(true);
        try {
            await saveCheckInDetails(booking.id, adv.id, form);
            setIsDone(true);
        } catch (error: any) {
            console.error(error);
            alert(error?.message || 'Hubo un error al guardar tu información. Por favor, intenta de nuevo.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isDone) {
        return (
            <div className="max-w-xl mx-auto my-12 p-8 sm:p-10 rounded-3xl text-center bg-stone-900/90 border border-emerald-500/40 shadow-[0_16px_50px_rgba(16,185,129,0.15)] backdrop-blur-xl">
                <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                </div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400 block mb-2">
                    Ficha Socorro Andino Verificada
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mb-3">
                    ¡Expedition Pass Activo!
                </h2>
                <p className="text-white/70 text-sm font-light mb-6 leading-relaxed">
                    Tu ficha médica completa (estándar Cuerpo de Socorro Andino) y tu liberación de responsabilidad han quedado registradas en el sistema operativo de <strong className="text-white">Santiago Hiking</strong>.
                </p>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-left space-y-2 mb-8 text-xs font-mono">
                    <div className="flex justify-between text-white/60">
                        <span>Expedición:</span>
                        <strong className="text-white">{title}</strong>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>Fecha:</span>
                        <strong className="text-amber-400 capitalize">{formattedDate}</strong>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>Integrante:</span>
                        <span className="text-white">{form.first_name} {form.last_name}</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>RUT / Pasaporte:</span>
                        <span className="text-white">{form.rut}</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>Peso / Estatura:</span>
                        <span className="text-white">{form.weight_kg} kg · {form.height_cm} cm</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>Grupo Sanguíneo:</span>
                        <span className="text-emerald-400">{form.blood_type}</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>Previsión / Seguro:</span>
                        <span className="text-white">{form.health_insurance}</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                        <span>Contacto Emergencia:</span>
                        <span className="text-white">{form.emergency_contact_name}</span>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        type="button"
                        onClick={() => setIsDone(false)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-amber-500/40 hover:bg-amber-500/10 text-amber-300 text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer"
                    >
                        <Edit3 className="w-4 h-4" /> Editar Ficha Médica
                    </button>
                    <a
                        href={`https://wa.me/56984021940?text=${encodeURIComponent(`¡Hola Gaz! Ya completé mi Ficha Médica de Socorro Andino para ${title} (${form.first_name} ${form.last_name}).`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-arcteryx-primary inline-flex items-center justify-center gap-2 !py-3.5 !px-6 text-xs font-mono font-bold tracking-widest"
                    >
                        <MessageCircle className="w-4 h-4" /> ESCRIBIR A CORDADA
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8 w-full my-6">

            {/* Cabecera */}
            <div className="text-center space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-amber-400 font-bold block">
                    Registro Obligatorio de Cordada · Estándar Socorro Andino (CSA)
                </span>
                <h1 className="text-2xl sm:text-4xl font-black uppercase text-white tracking-tight">
                    Ficha Médica & Seguridad
                </h1>
                <p className="text-xs sm:text-sm text-white/60 font-light max-w-lg mx-auto leading-relaxed">
                    Cada integrante debe completar su ficha médica individual (incluyendo peso, estatura, documento, previsión/seguro y antecedentes médicos) para el registro oficial ante el Cuerpo de Socorro Andino y protocolos de montaña.
                </p>
            </div>

            {booking?.waiver_signed && !hasCompleteCsa && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200 leading-relaxed">
                    <strong className="text-amber-300 uppercase font-mono block mb-1">Actualización requerida (Ficha Socorro Andino)</strong>
                    Ya tenemos tus datos iniciales cargados abajo. Solo completa los campos faltantes (peso, estatura, fecha de nacimiento, nacionalidad y previsión/seguro médico) y guarda para activar tu ficha completa.
                </div>
            )}

            {/* Tarjeta de Resumen de la Expedición */}
            <div
                className="p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
            >
                <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 block mb-1">
                        Expedición Confirmada
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold uppercase text-white">
                        {title}
                    </h3>
                    <p className="text-xs text-white/60 font-mono mt-1 capitalize">
                        {formattedDate} {form.first_name && `· Participante: ${form.first_name} ${form.last_name}`}
                    </p>
                </div>
                <div className="sm:text-right">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-mono font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Cupo Confirmado
                    </span>
                </div>
            </div>

            {/* SECCIÓN 1: Identificación Oficial y Datos Personales (CSA / CONAF) */}
            <div
                className="p-6 sm:p-8 rounded-3xl space-y-5"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
            >
                <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
                    <UserCheck className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                        <h3 className="text-sm font-bold uppercase text-white font-mono">
                            1. Identificación Personal (Registro Socorro Andino / CONAF)
                        </h3>
                        <span className="text-[11px] text-white/50 font-light">
                            Datos personales oficiales del participante
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Nombre(s) <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.first_name}
                            onChange={(e) => setForm(f => ({ ...f, first_name: e.target.value }))}
                            placeholder="Ej. Joseph Caleb"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && form.first_name.trim().length < 2
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Apellido(s) <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.last_name}
                            onChange={(e) => setForm(f => ({ ...f, last_name: e.target.value }))}
                            placeholder="Ej. Anderson"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && form.last_name.trim().length < 2
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            RUT o Pasaporte <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.rut}
                            onChange={(e) => setForm(f => ({ ...f, rut: e.target.value }))}
                            placeholder="Ej. 18.234.567-8 o N° Pasaporte"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && !isRutValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                        {touched && !isRutValid && (
                            <span className="text-[10px] text-red-400 font-mono">Ingresa un RUT o Pasaporte válido</span>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Fecha de Nacimiento <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="date"
                            value={form.birth_date}
                            onChange={(e) => setForm(f => ({ ...f, birth_date: e.target.value }))}
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white focus:outline-none transition-all ${
                                touched && !isBirthDateValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                        {touched && !isBirthDateValid && (
                            <span className="text-[10px] text-red-400 font-mono">Fecha de nacimiento obligatoria</span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Nacionalidad <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.nationality}
                            onChange={(e) => setForm(f => ({ ...f, nationality: e.target.value }))}
                            placeholder="Ej. Chilena / Estadounidense / Colombiana"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && !isNationalityValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Sexo
                        </label>
                        <select
                            value={form.sex}
                            onChange={(e) => setForm(f => ({ ...f, sex: e.target.value }))}
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        >
                            <option value="" className="bg-stone-900 text-white">Seleccionar...</option>
                            <option value="Masculino" className="bg-stone-900 text-white">Masculino</option>
                            <option value="Femenino" className="bg-stone-900 text-white">Femenino</option>
                            <option value="Otro / Prefiero no indicar" className="bg-stone-900 text-white">Otro / Prefiero no indicar</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Teléfono / WhatsApp Personal
                        </label>
                        <input
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                            placeholder="+56 9 ... o +1 ..."
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Correo Electrónico
                        </label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                            placeholder="correo@ejemplo.com"
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                        Domicilio o Alojamiento en Chile (Hotel / Comuna)
                    </label>
                    <input
                        type="text"
                        value={form.address_or_lodging}
                        onChange={(e) => setForm(f => ({ ...f, address_or_lodging: e.target.value }))}
                        placeholder="Ej. Hotel Providencia / Las Condes, Santiago"
                        className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                    />
                </div>
            </div>

            {/* SECCIÓN 2: Datos Antropométricos & Seguro (Socorro Andino) */}
            <div
                className="p-6 sm:p-8 rounded-3xl space-y-5"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
            >
                <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
                    <Scale className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                        <h3 className="text-sm font-bold uppercase text-white font-mono">
                            2. Datos Físicos & Previsión / Seguro de Rescate
                        </h3>
                        <span className="text-[11px] text-white/50 font-light">
                            Requerido por Socorro Andino para logística de evacuación, dosificación y cobertura
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Peso (kg) <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="number"
                            min={25}
                            max={250}
                            value={form.weight_kg}
                            onChange={(e) => setForm(f => ({ ...f, weight_kg: e.target.value }))}
                            placeholder="Ej. 78"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && !isWeightValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                        {touched && !isWeightValid && (
                            <span className="text-[10px] text-red-400 font-mono">Peso en kg obligatorio</span>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Estatura (cm) <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="number"
                            min={100}
                            max={230}
                            value={form.height_cm}
                            onChange={(e) => setForm(f => ({ ...f, height_cm: e.target.value }))}
                            placeholder="Ej. 178"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && !isHeightValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                        {touched && !isHeightValid && (
                            <span className="text-[10px] text-red-400 font-mono">Estatura en cm obligatoria</span>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Nivel en Montaña
                        </label>
                        <select
                            value={form.mountain_experience_level}
                            onChange={(e) => setForm(f => ({ ...f, mountain_experience_level: e.target.value }))}
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        >
                            <option value="Principiante" className="bg-stone-900 text-white">Principiante</option>
                            <option value="Intermedio" className="bg-stone-900 text-white">Intermedio</option>
                            <option value="Avanzado" className="bg-stone-900 text-white">Avanzado</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                        Previsión de Salud o Seguro Médico / Viaje (y N° Póliza si aplica) <span className="text-red-400 font-bold">*</span>
                    </label>
                    <input
                        type="text"
                        value={form.health_insurance}
                        onChange={(e) => setForm(f => ({ ...f, health_insurance: e.target.value }))}
                        placeholder="Ej. Fonasa / Isapre Colmena / Assist Card #12345 / World Nomads / Sin seguro"
                        className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                            touched && !isInsuranceValid
                                ? 'border-red-500 bg-red-950/20'
                                : 'border-white/15 focus:border-amber-400 bg-black/40'
                        }`}
                        style={{ borderWidth: '1px' }}
                    />
                    {touched && !isInsuranceValid && (
                        <span className="text-[10px] text-red-400 font-mono">Indica tu previsión o seguro médico</span>
                    )}
                </div>
            </div>

            {/* SECCIÓN 3: Ficha Médica Clínica Completa */}
            <div
                className="p-6 sm:p-8 rounded-3xl space-y-5"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
            >
                <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
                    <HeartPulse className="w-5 h-5 text-red-400 shrink-0" />
                    <div>
                        <h3 className="text-sm font-bold uppercase text-white font-mono">
                            3. Ficha Médica Completa (Protocolo CSA / WFR)
                        </h3>
                        <span className="text-[11px] text-white/50 font-light">
                            Información clínica confidencial para atención de primeros auxilios en terreno
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Grupo Sanguíneo y Factor Rh <span className="text-red-400 font-bold">*</span>
                        </label>
                        <select
                            value={form.blood_type}
                            onChange={(e) => setForm(f => ({ ...f, blood_type: e.target.value }))}
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        >
                            <option value="O+" className="bg-stone-900 text-white">O Positivo (O+)</option>
                            <option value="O-" className="bg-stone-900 text-white">O Negativo (O-)</option>
                            <option value="A+" className="bg-stone-900 text-white">A Positivo (A+)</option>
                            <option value="A-" className="bg-stone-900 text-white">A Negativo (A-)</option>
                            <option value="B+" className="bg-stone-900 text-white">B Positivo (B+)</option>
                            <option value="B-" className="bg-stone-900 text-white">B Negativo (B-)</option>
                            <option value="AB+" className="bg-stone-900 text-white">AB Positivo (AB+)</option>
                            <option value="AB-" className="bg-stone-900 text-white">AB Negativo (AB-)</option>
                            <option value="Desconocido" className="bg-stone-900 text-white">No lo recuerdo / Desconocido</option>
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Alergias (Medicamentos, Alimentos, Picaduras)
                        </label>
                        <input
                            type="text"
                            value={form.allergies}
                            onChange={(e) => setForm(f => ({ ...f, allergies: e.target.value }))}
                            placeholder="Ej. Ninguna / Penicilina / Picadura de avispa / Maní"
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                        Enfermedades Crónicas / Patologías Preexistentes (Asma, Hipertensión, Diabetes, Cardiopatías, Epilepsia, Vértigo)
                    </label>
                    <input
                        type="text"
                        value={form.medical_conditions}
                        onChange={(e) => setForm(f => ({ ...f, medical_conditions: e.target.value }))}
                        placeholder="Ej. Ninguna / Asma leve controlada con inhalador"
                        className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Medicamentos de Uso Habitual (y Dosis)
                        </label>
                        <input
                            type="text"
                            value={form.medications}
                            onChange={(e) => setForm(f => ({ ...f, medications: e.target.value }))}
                            placeholder="Ej. Ninguno / Salbutamol SOS"
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Cirugías, Fracturas o Lesiones Recientes (12 meses)
                        </label>
                        <input
                            type="text"
                            value={form.surgeries_or_injuries}
                            onChange={(e) => setForm(f => ({ ...f, surgeries_or_injuries: e.target.value }))}
                            placeholder="Ej. Ninguna / Esguince tobillo hace 4 meses"
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            ¿Antecedentes de Mal de Altura (Puna) o Desmayos?
                        </label>
                        <select
                            value={form.altitude_sickness_history}
                            onChange={(e) => setForm(f => ({ ...f, altitude_sickness_history: e.target.value }))}
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        >
                            <option value="No" className="bg-stone-900 text-white">No</option>
                            <option value="Leve (dolor de cabeza en altura)" className="bg-stone-900 text-white">Leve (dolor de cabeza en altura)</option>
                            <option value="Sí (mal de altura / desmayos previos)" className="bg-stone-900 text-white">Sí (mal de altura / desmayos previos)</option>
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Restricciones Alimentarias
                        </label>
                        <input
                            type="text"
                            value={form.dietary_restrictions}
                            onChange={(e) => setForm(f => ({ ...f, dietary_restrictions: e.target.value }))}
                            placeholder="Ej. Ninguna / Vegetariano / Celíaco"
                            className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* SECCIÓN 4: Contacto de Emergencia */}
            <div
                className="p-6 sm:p-8 rounded-3xl space-y-5"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
            >
                <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
                    <Phone className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                        <h3 className="text-sm font-bold uppercase text-white font-mono">
                            4. Contacto de Emergencia
                        </h3>
                        <span className="text-[11px] text-white/50 font-light">
                            Persona a contactar inmediatamente en caso de emergencia
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Nombre Completo <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.emergency_contact_name}
                            onChange={(e) => setForm(f => ({ ...f, emergency_contact_name: e.target.value }))}
                            placeholder="Ej. Carlos Cardona"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && !isContactNameValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                        {touched && !isContactNameValid && (
                            <span className="text-[10px] text-red-400 font-mono">Nombre de contacto obligatorio</span>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                            Teléfono de Contacto (con código país) <span className="text-red-400 font-bold">*</span>
                        </label>
                        <input
                            type="tel"
                            value={form.emergency_contact_phone}
                            onChange={(e) => setForm(f => ({ ...f, emergency_contact_phone: e.target.value }))}
                            placeholder="+56 9 8765 4321"
                            className={`w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none transition-all ${
                                touched && !isContactPhoneValid
                                    ? 'border-red-500 bg-red-950/20'
                                    : 'border-white/15 focus:border-amber-400 bg-black/40'
                            }`}
                            style={{ borderWidth: '1px' }}
                        />
                        {touched && !isContactPhoneValid && (
                            <span className="text-[10px] text-red-400 font-mono">Ingresa un teléfono válido</span>
                        )}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-[11px] font-mono uppercase font-semibold text-white/80 block">
                        Parentesco o Relación
                    </label>
                    <input
                        type="text"
                        value={form.emergency_relationship}
                        onChange={(e) => setForm(f => ({ ...f, emergency_relationship: e.target.value }))}
                        placeholder="Ej. Madre / Padre / Pareja / Suegro / Amigo"
                        className="w-full rounded-xl px-4 py-3 text-sm text-white bg-black/40 border border-white/15 focus:border-amber-400 focus:outline-none transition-all"
                    />
                </div>
            </div>

            {/* SECCIÓN 5: Liberación de Responsabilidades (Waiver) */}
            <div
                className="p-6 sm:p-8 rounded-3xl space-y-4"
                style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
            >
                <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                    <h3 className="text-sm font-bold uppercase text-white font-mono">
                        5. Declaración de Veracidad & Liberación de Responsabilidad
                    </h3>
                </div>

                <div className="text-xs text-white/60 leading-relaxed space-y-2 max-h-40 overflow-y-auto pr-3 font-light">
                    <p>1. Declaro que toda la información médica, antropométrica y de contacto ingresada en esta ficha es verídica y completa para uso en registro ante el Cuerpo de Socorro Andino y asistencia de primeros auxilios.</p>
                    <p>2. Declaro estar en condiciones físicas y cardiovasculares compatibles con el senderismo en montaña y acataré en todo momento las decisiones del líder de cordada.</p>
                    <p>3. Entiendo los riesgos objetivos propios del terreno agreste (condiciones meteorológicas cambiantes, desniveles pronunciados y terreno irregular) y autorizo a Santiago Hiking a coordinar asistencia médica o de rescate en caso de emergencia.</p>
                </div>

                <label className="flex items-start gap-3.5 p-4 rounded-xl border border-white/15 hover:border-amber-400/50 cursor-pointer bg-black/40 transition-colors">
                    <input
                        type="checkbox"
                        checked={accepted}
                        onChange={(e) => setAccepted(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-white/30 text-amber-500 focus:ring-amber-400 bg-stone-900 cursor-pointer accent-amber-500 shrink-0"
                    />
                    <div className="text-xs text-white/80 leading-relaxed">
                        <strong className="text-white block font-medium">Declaro veracidad y acepto el Waiver de Montaña *</strong>
                        <span className="text-[11px] text-white/50 block mt-0.5">
                            Mi firma digital quedará asociada a mi documento ({form.rut || 'RUT/Pasaporte'}) y fecha de hoy.
                        </span>
                    </div>
                </label>
            </div>

            {/* Botón de Guardar Ficha Socorro Andino */}
            <div className="space-y-3 pt-2">
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className={`btn-arcteryx-primary w-full !py-4 rounded-xl text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 shadow-[0_0_24px_rgba(245,158,11,0.35)] transition-all cursor-pointer ${
                        !canSubmit ? 'opacity-60' : 'hover:scale-[1.01]'
                    }`}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin text-stone-950" />
                            <span>Guardando Ficha Socorro Andino...</span>
                        </>
                    ) : (
                        <>
                            <FileHeart className="w-4 h-4 text-stone-950" />
                            <span>GUARDAR FICHA MÉDICA SOCORRO ANDINO →</span>
                        </>
                    )}
                </button>

                <div className="text-center">
                    <Link href="/" className="text-xs text-white/40 hover:text-white/80 font-mono transition-colors">
                        ← Volver a la página principal
                    </Link>
                </div>
            </div>

        </div>
    );
}
