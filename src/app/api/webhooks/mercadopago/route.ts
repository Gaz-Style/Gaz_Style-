import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import MercadoPagoConfig, { Payment } from 'mercadopago';
import { sendWhatsAppMessage } from '@/lib/whatsapp';
import { sendExpeditionTicketEmail } from '@/lib/email';

const client = new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
});

function getAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );
}

function extractPaxCount(
    routeRequested?: string | null,
    paymentDescription?: string | null,
    paidAmount?: number,
    basePrice?: number | null
): number {
    for (const text of [routeRequested, paymentDescription]) {
        if (!text) continue;
        const match = text.match(/\((\d+)\s*pax/i) || text.match(/(\d+)\s*pax/i);
        if (match && Number(match[1]) > 0) {
            return Number(match[1]);
        }
    }
    if (paidAmount && basePrice && Number(basePrice) > 0 && paidAmount >= Number(basePrice)) {
        return Math.max(1, Math.round(paidAmount / Number(basePrice)));
    }
    return 1;
}

export async function POST(request: NextRequest) {
    try {
        let body: any = {};
        try {
            body = await request.json();
        } catch {
            body = {};
        }

        const { searchParams } = new URL(request.url);
        const type = body?.type || searchParams.get('topic') || searchParams.get('type');
        const paymentId = body?.data?.id || searchParams.get('data.id') || searchParams.get('id');

        // MercadoPago sends payment notifications
        if ((type === 'payment' || body?.action?.startsWith('payment.')) && paymentId) {
            const paymentClient = new Payment(client);
            const payment = await paymentClient.get({ id: paymentId });

            const bookingId = payment.external_reference;
            const status = payment.status;     // 'approved' | 'pending' | 'rejected'
            const paidAmount = Number(payment.transaction_amount || 0);
            const paymentDescription = payment.description || '';

            const supabase = getAdminClient();

            if (!bookingId) {
                return NextResponse.json({ received: true }, { status: 200 });
            }

            // Si el pago fue rechazado o cancelado, reflejarlo en el booking titular y en sus acompañantes vinculados
            if (status === 'rejected' || status === 'cancelled') {
                await supabase
                    .from('bookings')
                    .update({
                        payment_status: 'failed',
                        status: 'cancelled',
                    })
                    .eq('id', bookingId)
                    .eq('payment_status', 'pending');

                await supabase
                    .from('bookings')
                    .update({
                        payment_status: 'failed',
                        status: 'cancelled',
                    })
                    .ilike('route_requested', `%[Grupo #${bookingId}]%`)
                    .eq('payment_status', 'pending');

                return NextResponse.json({ received: true }, { status: 200 });
            }

            if (status === 'approved') {
                // 1. Fetch booking details FIRST (for idempotency + real columns — crm_adventurers has first_name/last_name, NOT full_name)
                const { data: booking, error: bookingFetchErr } = await supabase
                    .from('bookings')
                    .select(`
                        id,
                        departure_id,
                        adventurer_id,
                        total_price,
                        amount_paid,
                        payment_status,
                        status,
                        route_requested,
                        requested_date,
                        adventurer:crm_adventurers (
                            id,
                            first_name,
                            last_name,
                            phone,
                            email
                        ),
                        departure:agenda_departures (
                            id,
                            start_date,
                            current_pax,
                            adventures_catalog (
                                title,
                                base_price
                            )
                        )
                    `)
                    .eq('id', bookingId)
                    .maybeSingle();

                if (bookingFetchErr) {
                    console.error('MP Webhook: Error fetching booking:', bookingFetchErr);
                }

                const wasAlreadyPaid = booking?.payment_status === 'paid';
                const adv = (Array.isArray(booking?.adventurer) ? booking?.adventurer[0] : booking?.adventurer) as any;
                const dep = (Array.isArray(booking?.departure) ? booking?.departure[0] : booking?.departure) as any;
                const catalog = (Array.isArray(dep?.adventures_catalog) ? dep?.adventures_catalog[0] : dep?.adventures_catalog) as any;

                const paxCount = extractPaxCount(
                    booking?.route_requested,
                    paymentDescription,
                    paidAmount,
                    catalog?.base_price
                );

                const routeTitle =
                    booking?.route_requested ||
                    paymentDescription ||
                    catalog?.title ||
                    'tu aventura de montaña';

                // 2. Update booking to paid & confirmed (preserving route_requested and requested_date)
                const bookingUpdate: Record<string, any> = {
                    payment_status: 'paid',
                    amount_paid: paidAmount,
                    status: 'confirmed',
                };
                if (!booking?.route_requested) {
                    bookingUpdate.route_requested =
                        paymentDescription ||
                        (catalog?.title ? `${catalog.title}${paxCount > 1 ? ` (${paxCount} pax)` : ''}` : null);
                }
                if (!booking?.requested_date && dep?.start_date) {
                    bookingUpdate.requested_date = dep.start_date;
                }

                const { error: updateBookingErr } = await supabase
                    .from('bookings')
                    .update(bookingUpdate)
                    .eq('id', bookingId);

                if (updateBookingErr) {
                    console.error('MP Webhook: Error updating booking:', updateBookingErr);
                }

                // Solo ejecutar efectos secundarios una sola vez (idempotencia ante reintentos de MercadoPago)
                if (!wasAlreadyPaid) {
                    // 3. Increment current_pax by actual paxCount & confirm departure
                    if (booking?.departure_id) {
                        const { data: currentDep } = await supabase
                            .from('agenda_departures')
                            .select('current_pax')
                            .eq('id', booking.departure_id)
                            .single();

                        if (currentDep) {
                            await supabase
                                .from('agenda_departures')
                                .update({
                                    current_pax: Number(currentDep.current_pax || 0) + paxCount,
                                    status: 'confirmed',
                                })
                                .eq('id', booking.departure_id);
                        }
                    }

                    // 4. Insert into sales_ledger (Planilla de Ventas / Libro Mayor)
                    const { data: existingSale } = await supabase
                        .from('sales_ledger')
                        .select('id')
                        .eq('booking_id', bookingId)
                        .maybeSingle();

                    const internalSaleId = `SH-MP-${String(paymentId).slice(-6)}`;
                    if (!existingSale) {
                        const totalAmount = Number(booking?.total_price || paidAmount);
                        const { error: ledgerErr } = await supabase.from('sales_ledger').insert({
                            internal_id: internalSaleId,
                            adventurer_id: null, // FK apunta a tabla legacy adventurers; la relación activa va vía booking_id -> bookings -> crm_adventurers
                            booking_id: bookingId,
                            total_amount: totalAmount,
                            paid_amount: paidAmount,
                            status: paidAmount >= totalAmount ? 'completed' : 'pending',
                            payment_method: 'mercadopago',
                        });
                        if (ledgerErr) {
                            console.error('MP Webhook: Error inserting into sales_ledger:', ledgerErr);
                        }
                    }

                    // 5. Record income in Libro Mayor (con departure_id vinculado)
                    await supabase.from('general_income').insert({
                        income_date: new Date().toISOString().split('T')[0],
                        description: `Reserva MercadoPago #${bookingId.substring(0, 8)} — ${routeTitle}`,
                        amount: paidAmount,
                        category: 'Reserva Tour',
                        departure_id: booking?.departure_id || null,
                        payment_method: 'MercadoPago',
                    });

                    console.log(`✅ Booking ${bookingId} confirmed (${paxCount} pax). Amount: $${paidAmount}`);

                    const firstName = adv?.first_name || 'Aventurero';
                    const fullName = [adv?.first_name, adv?.last_name].filter(Boolean).join(' ') || firstName;
                    const clientEmail = adv?.email || '';

                    let formattedDate = 'la fecha reservada';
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

                    // 6. Confirmar también los bookings de acompañantes vinculados y enviar Expedition Pass + Ficha CSA a TODOS los integrantes
                    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.santiagohiking.com';

                    if (clientEmail && clientEmail.includes('@')) {
                        try {
                            await sendExpeditionTicketEmail({
                                to: clientEmail,
                                name: firstName,
                                adventureTitle: catalog?.title || routeTitle,
                                departureDate: formattedDate,
                                meetingPoint: 'Punto oficial de cordada Santiago Hiking',
                                meetingTime: '08:00 hrs',
                                totalPaid: `$${Number(paidAmount).toLocaleString('es-CL')} CLP (${paxCount} pax)`,
                                ticketId: internalSaleId,
                                bookingId,
                                whatsappLink: 'https://wa.me/56984021940',
                                checkinLink: `${siteUrl}/check-in/${bookingId}`,
                            });
                        } catch (emailErr) {
                            console.error('MP Webhook: Error sending Expedition Pass email to titular:', emailErr);
                        }
                    }

                    // Buscar acompañantes vinculados a esta compra grupal ([Grupo #<bookingId>])
                    try {
                        const { data: companionBookings } = await supabase
                            .from('bookings')
                            .select(`
                                id,
                                adventurer:crm_adventurers (
                                    id,
                                    first_name,
                                    last_name,
                                    email
                                )
                            `)
                            .ilike('route_requested', `%[Grupo #${bookingId}]%`);

                        if (companionBookings && companionBookings.length > 0) {
                            // Confirmar todos los tickets de acompañantes
                            await supabase
                                .from('bookings')
                                .update({
                                    payment_status: 'paid',
                                    status: 'confirmed',
                                })
                                .in('id', companionBookings.map((c: any) => c.id));

                            // Enviar correo individual con su enlace propio de Ficha Médica Socorro Andino
                            for (const compBk of companionBookings) {
                                const compAdv = (Array.isArray(compBk.adventurer) ? compBk.adventurer[0] : compBk.adventurer) as any;
                                const compEmail = compAdv?.email || '';
                                if (compEmail && compEmail.includes('@') && !compEmail.endsWith('@cordada.santiagohiking.com')) {
                                    try {
                                        await sendExpeditionTicketEmail({
                                            to: compEmail,
                                            name: compAdv?.first_name || 'Aventurero',
                                            adventureTitle: catalog?.title || routeTitle,
                                            departureDate: formattedDate,
                                            meetingPoint: 'Punto oficial de cordada Santiago Hiking',
                                            meetingTime: '08:00 hrs',
                                            totalPaid: `Cupo incluido (Cordada ${fullName})`,
                                            ticketId: `${internalSaleId}-C`,
                                            bookingId: compBk.id,
                                            whatsappLink: 'https://wa.me/56984021940',
                                            checkinLink: `${siteUrl}/check-in/${compBk.id}`,
                                        });
                                    } catch (compMailErr) {
                                        console.error(`MP Webhook: Error sending email to companion ${compEmail}:`, compMailErr);
                                    }
                                }
                            }
                        }
                    } catch (compErr) {
                        console.error('MP Webhook: Error processing companion bookings:', compErr);
                    }

                    // 7. Send automated WhatsApp confirmation to customer
                    if (adv?.phone) {
                        const clientPhone = adv.phone.replace(/\D/g, '');
                        const customerMsg =
                            `¡Tu aventura está 100% confirmada! 🏔️✨\n\n` +
                            `Hola ${firstName}, confirmamos la recepción de tu pago de $${Number(paidAmount).toLocaleString('es-CL')} CLP (${paxCount} cupo${paxCount > 1 ? 's' : ''}) para *${catalog?.title || routeTitle}* (${formattedDate}).\n\n` +
                            `Acabamos de emitir y enviar a tu correo (*${clientEmail || 'tu correo registrado'}*) el comprobante oficial y tu *Expedition Pass* con las coordenadas del punto de encuentro, horarios y equipamiento requerido.\n\n` +
                            `¡Nos vemos en la montaña! Si tienes cualquier consulta previa, puedes responder directamente a este mensaje.`;

                        try {
                            await sendWhatsAppMessage(clientPhone, customerMsg);
                        } catch (waErr) {
                            console.error('MP Webhook: Error sending WhatsApp to customer:', waErr);
                        }

                        // Registrar en el LiveChat/CRM
                        try {
                            let { data: chat } = await supabase
                                .from('crm_whatsapp_chats')
                                .select('id')
                                .eq('phone_number', clientPhone)
                                .maybeSingle();

                            if (!chat) {
                                const { data: newChat } = await supabase
                                    .from('crm_whatsapp_chats')
                                    .insert({
                                        phone_number: clientPhone,
                                        session_status: 'bot',
                                        customer_id: null,
                                        last_message: customerMsg.slice(0, 200),
                                        last_message_at: new Date().toISOString(),
                                    })
                                    .select('id')
                                    .maybeSingle();
                                chat = newChat;
                            }

                            if (chat?.id) {
                                await supabase.from('crm_whatsapp_messages').insert({
                                    chat_id: chat.id,
                                    sender_type: 'bot',
                                    message_type: 'text',
                                    content: customerMsg,
                                });
                                await supabase
                                    .from('crm_whatsapp_chats')
                                    .update({
                                        last_message: customerMsg.slice(0, 200),
                                        last_message_at: new Date().toISOString(),
                                    })
                                    .eq('id', chat.id);
                            }
                        } catch (crmErr) {
                            console.error('Error logging WhatsApp confirmation in CRM:', crmErr);
                        }
                    }

                    // 8. Send instant alert to Mario Cruz (Founder / Admin)
                    try {
                        const adminPhone = process.env.ADMIN_NOTIFICATION_PHONE || '56984021940';
                        const adminAlert =
                            `🔔 ¡NUEVA RESERVA CONFIRMADA Y PAGADA!\n\n` +
                            `👤 Cliente: ${fullName}\n` +
                            `📞 Teléfono: ${adv?.phone || 'No registrado'}\n` +
                            `📧 Correo: ${clientEmail || 'No registrado'}\n` +
                            `🏔️ Ruta: ${routeTitle}\n` +
                            `👥 Cupos: ${paxCount} pax\n` +
                            `📅 Fecha: ${formattedDate}\n` +
                            `💰 Monto: $${Number(paidAmount).toLocaleString('es-CL')} CLP\n` +
                            `🎫 ID Reserva: #${bookingId.substring(0, 8)} (${internalSaleId})`;
                        await sendWhatsAppMessage(adminPhone, adminAlert);
                    } catch (adminErr) {
                        console.error('Error sending WhatsApp alert to admin:', adminErr);
                    }

                    // 9. Revalidate admin views
                    try {
                        revalidatePath('/admin');
                        revalidatePath('/admin/sales');
                        revalidatePath('/admin/calendario');
                        revalidatePath('/admin/operaciones');
                        revalidatePath('/admin/finance');
                        revalidatePath('/admin/registro-aventurero');
                    } catch (_) {}
                }
            }
        }

        return NextResponse.json({ received: true }, { status: 200 });
    } catch (error) {
        console.error('MP Webhook error:', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}
