'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { sendExpeditionTicketEmail } from '@/lib/email';

function getAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );
}

function isRealEmail(email?: string | null): boolean {
    if (!email) return false;
    const clean = email.trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) && !clean.endsWith('@cordada.santiagohiking.com');
}

export async function sendMemberExpeditionPassAction(payload: {
    bookingId: string;
    departureId: string;
    overrideEmail?: string;
    meetingPoint?: string;
    meetingTime?: string;
}) {
    const supabase = getAdminClient();
    const { data: booking, error } = await supabase
        .from('bookings')
        .select(`
            id,
            departure_id,
            amount_paid,
            total_price,
            route_requested,
            crm_adventurers (
                id, first_name, last_name, email
            ),
            agenda_departures (
                start_date,
                adventures_catalog (title)
            )
        `)
        .eq('id', payload.bookingId)
        .single();

    if (error || !booking) {
        return { success: false, error: 'Reserva no encontrada' };
    }

    const adv = (Array.isArray(booking.crm_adventurers) ? booking.crm_adventurers[0] : booking.crm_adventurers) as any;
    const dep = (Array.isArray(booking.agenda_departures) ? booking.agenda_departures[0] : booking.agenda_departures) as any;
    const catalog = (Array.isArray(dep?.adventures_catalog) ? dep?.adventures_catalog[0] : dep?.adventures_catalog) as any;

    let targetEmail = payload.overrideEmail?.trim().toLowerCase() || adv?.email?.trim().toLowerCase() || '';

    if (!isRealEmail(targetEmail)) {
        return { success: false, error: 'Ingresa un correo electrónico válido para este integrante.' };
    }

    // Si se ingresó un correo nuevo para el integrante, actualizarlo en crm_adventurers
    if (payload.overrideEmail?.trim() && adv?.id) {
        const { data: conflict } = await supabase
            .from('crm_adventurers')
            .select('id')
            .eq('email', targetEmail)
            .neq('id', adv.id)
            .maybeSingle();

        if (!conflict) {
            await supabase
                .from('crm_adventurers')
                .update({ email: targetEmail })
                .eq('id', adv.id);
        }
    }

    let formattedDate = 'Fecha confirmada';
    if (dep?.start_date) {
        try {
            formattedDate = new Date(`${dep.start_date}T12:00:00Z`).toLocaleDateString('es-CL', {
                timeZone: 'UTC',
                weekday: 'long',
                day: 'numeric',
                month: 'long',
            });
        } catch (_) {}
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.santiagohiking.com';
    const paidAmount = Number(booking.amount_paid || 0);
    const totalPaidLabel = paidAmount > 0
        ? `$${paidAmount.toLocaleString('es-CL')} CLP`
        : 'Cupo confirmado en cordada';

    const res = await sendExpeditionTicketEmail({
        to: targetEmail,
        name: adv?.first_name || 'Aventurero',
        adventureTitle: catalog?.title || booking.route_requested || 'Expedición Santiago Hiking',
        departureDate: formattedDate,
        meetingPoint: payload.meetingPoint || 'Punto oficial de cordada Santiago Hiking',
        meetingTime: payload.meetingTime || '08:00 hrs',
        totalPaid: totalPaidLabel,
        ticketId: booking.id.slice(0, 8).toUpperCase(),
        bookingId: booking.id,
        whatsappLink: 'https://wa.me/56984021940',
        checkinLink: `${siteUrl}/check-in/${booking.id}`,
    });

    revalidatePath(`/admin/operaciones/${payload.departureId}`);
    revalidatePath('/admin/registro-aventurero');

    return res.success
        ? { success: true, email: targetEmail }
        : { success: false, error: String(res.error || 'Error enviando correo') };
}

export async function sendCordadaPassesAction(departureId: string) {
    const supabase = getAdminClient();
    const { data: bookings } = await supabase
        .from('bookings')
        .select(`
            id,
            crm_adventurers (first_name, last_name, email)
        `)
        .eq('departure_id', departureId)
        .in('payment_status', ['paid', 'approved', 'partial'])
        .neq('status', 'cancelled');

    if (!bookings || bookings.length === 0) {
        return { success: false, sent: [] as string[], skipped: [] as string[], error: 'No hay integrantes confirmados.' };
    }

    const sent: string[] = [];
    const skipped: string[] = [];

    for (const bk of bookings) {
        const adv = (Array.isArray(bk.crm_adventurers) ? bk.crm_adventurers[0] : bk.crm_adventurers) as any;
        const fullName = `${adv?.first_name || ''} ${adv?.last_name || ''}`.trim() || 'Integrante';
        if (!isRealEmail(adv?.email)) {
            skipped.push(`${fullName} (sin correo real registrado)`);
            continue;
        }
        const res = await sendMemberExpeditionPassAction({
            bookingId: bk.id,
            departureId,
        });
        if (res.success) sent.push(`${fullName} (${adv.email})`);
        else skipped.push(`${fullName} (error: ${res.error})`);
    }

    revalidatePath(`/admin/operaciones/${departureId}`);
    return { success: sent.length > 0, sent, skipped };
}
