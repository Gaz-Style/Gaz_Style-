'use client';

import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { sendMemberExpeditionPassAction, sendCordadaPassesAction } from '../actions';

export function SendAllCordadaButton({ departureId }: { departureId: string }) {
    const [loading, setLoading] = useState(false);
    const [resultMsg, setResultMsg] = useState<string | null>(null);

    const handleSendAll = async () => {
        if (!confirm('¿Enviar el correo Expedition Pass + enlace de Ficha Médica Socorro Andino a todos los integrantes con correo registrado?')) {
            return;
        }
        setLoading(true);
        setResultMsg(null);
        try {
            const res = await sendCordadaPassesAction(departureId);
            const parts: string[] = [];
            if (res.sent?.length) parts.push(`Enviados (${res.sent.length}): ${res.sent.join(', ')}`);
            if (res.skipped?.length) parts.push(`Pendientes (${res.skipped.length}): ${res.skipped.join(', ')}`);
            setResultMsg(parts.join(' · ') || res.error || 'Proceso finalizado');
        } catch (e: any) {
            setResultMsg('Error: ' + (e?.message || 'No se pudo enviar'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-end gap-1.5">
            <button
                type="button"
                onClick={handleSendAll}
                disabled={loading}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider rounded-xl inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {loading ? 'Enviando...' : 'Enviar Correo a Toda la Cordada'}
            </button>
            {resultMsg && (
                <p className="text-[11px] text-amber-300 max-w-md text-right font-mono">{resultMsg}</p>
            )}
        </div>
    );
}

export function MemberEmailAction({
    bookingId,
    departureId,
    currentEmail,
    lastSentAt,
    lastSentTo,
}: {
    bookingId: string;
    departureId: string;
    currentEmail?: string | null;
    lastSentAt?: string | null;
    lastSentTo?: string | null;
}) {
    const isPlaceholder = Boolean(currentEmail && currentEmail.endsWith('@cordada.santiagohiking.com'));
    const [emailInput, setEmailInput] = useState(isPlaceholder ? '' : (currentEmail || ''));
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

    const handleSend = async () => {
        setLoading(true);
        setFeedback(null);
        try {
            const res = await sendMemberExpeditionPassAction({
                bookingId,
                departureId,
                overrideEmail: emailInput.trim() || undefined,
            });
            if (res.success) {
                setFeedback({ ok: true, text: `Enviado a ${res.email}` });
            } else {
                setFeedback({ ok: false, text: res.error || 'Error al enviar' });
            }
        } catch (e: any) {
            setFeedback({ ok: false, text: e?.message || 'Error al enviar' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-3 pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
                {lastSentAt ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Correo enviado ({new Date(lastSentAt).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })}) → {lastSentTo}
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[11px]">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Correo Expedition Pass pendiente de envío
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {(!currentEmail || isPlaceholder) && (
                    <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Ingresar correo del integrante..."
                        className="bg-black/50 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 w-56"
                    />
                )}
                <button
                    type="button"
                    onClick={handleSend}
                    disabled={loading}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-amber-500 hover:text-black text-white text-[11px] font-bold font-mono inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                    {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                    {lastSentAt ? 'Reenviar Pass + Ficha CSA' : 'Enviar Pass + Ficha CSA'}
                </button>
                {feedback && (
                    <span className={`text-[11px] font-mono ${feedback.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                        {feedback.text}
                    </span>
                )}
            </div>
        </div>
    );
}
