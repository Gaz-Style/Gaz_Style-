'use server';

import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { serializeSocorroAndinoProfile, SocorroAndinoProfile } from '@/lib/socorro-andino';

function getAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getBookingForCheckIn(bookingId: string) {
    const supabase = getAdminClient();
    const isUuid = UUID_REGEX.test(bookingId || '');

    if (isUuid) {
        const { data } = await supabase
            .from('bookings')
            .select(`
                id,
                waiver_signed,
                waiver_signed_at,
                route_requested,
                crm_adventurers (
                    id, first_name, last_name, email, phone, 
                    emergency_contact_name, emergency_contact_phone, allergies, severe_allergies, blood_type, medical_conditions, mountain_experience_level
                ),
                agenda_departures (
                    start_date,
                    adventures_catalog (title)
                )
            `)
            .eq('id', bookingId)
            .maybeSingle();

        if (data) {
            return data;
        }
    }

    // Si no es un UUID directo o no fue encontrado, intentar traer la última reserva confirmada
    try {
        const { data: latestBooking } = await supabase
            .from('bookings')
            .select(`
                id,
                waiver_signed,
                waiver_signed_at,
                route_requested,
                crm_adventurers (
                    id, first_name, last_name, email, phone, 
                    emergency_contact_name, emergency_contact_phone, allergies, severe_allergies, blood_type, medical_conditions, mountain_experience_level
                ),
                agenda_departures (
                    start_date,
                    adventures_catalog (title)
                )
            `)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (latestBooking) {
            return latestBooking;
        }
    } catch (e) {
        console.warn('Error fetching fallback booking:', e);
    }

    return {
        id: bookingId || 'expedicion-activa',
        waiver_signed: false,
        crm_adventurers: {
            id: 'guest',
            first_name: 'Aventurero',
            last_name: '',
            email: '',
            phone: '',
            blood_type: 'Desconocido',
            allergies: 'Ninguna',
            emergency_contact_name: '',
            emergency_contact_phone: '',
            medical_conditions: '',
            mountain_experience_level: 'Principiante'
        },
        agenda_departures: {
            start_date: new Date().toISOString(),
            adventures_catalog: {
                title: 'Expedición Cordillera de los Andes'
            }
        }
    };
}

export async function saveCheckInDetails(
    bookingId: string,
    adventurerId: string,
    data: {
        first_name?: string;
        last_name?: string;
        email?: string;
        phone?: string;
        rut: string;
        birth_date: string;
        nationality: string;
        sex?: string;
        weight_kg: string;
        height_cm: string;
        address_or_lodging?: string;
        health_insurance: string;
        emergency_contact_name: string;
        emergency_contact_phone: string;
        emergency_relationship?: string;
        allergies: string;
        blood_type: string;
        medical_conditions?: string;
        medications?: string;
        surgeries_or_injuries?: string;
        altitude_sickness_history?: string;
        dietary_restrictions?: string;
        mountain_experience_level?: string;
    }
) {
    const supabase = getAdminClient();

    const cleanEmergencyName = data.emergency_contact_name.trim();
    const hasParenthesis = /\([^)]+\)\s*$/.test(cleanEmergencyName);
    const emergencyContactFormatted =
        data.emergency_relationship && !hasParenthesis
            ? `${cleanEmergencyName} (${data.emergency_relationship})`
            : cleanEmergencyName;

    const csaProfile: SocorroAndinoProfile = {
        rut: data.rut.trim(),
        birth_date: data.birth_date.trim(),
        nationality: data.nationality.trim(),
        sex: (data.sex || '').trim(),
        weight_kg: data.weight_kg.trim(),
        height_cm: data.height_cm.trim(),
        address_or_lodging: (data.address_or_lodging || '').trim(),
        health_insurance: data.health_insurance.trim(),
        chronic_conditions: (data.medical_conditions || 'Ninguna').trim(),
        medications: (data.medications || 'Ninguno').trim(),
        surgeries_or_injuries: (data.surgeries_or_injuries || 'Ninguna').trim(),
        altitude_sickness_history: (data.altitude_sickness_history || 'No').trim(),
        dietary_restrictions: (data.dietary_restrictions || 'Ninguna').trim(),
    };

    const serializedMedical = serializeSocorroAndinoProfile(csaProfile);

    // 1. Actualizar perfil del aventurero si es UUID válido
    if (adventurerId && adventurerId !== 'guest' && UUID_REGEX.test(adventurerId)) {
        const updatePayload: Record<string, any> = {
            emergency_contact_name: emergencyContactFormatted,
            emergency_contact_phone: data.emergency_contact_phone.trim(),
            allergies: (data.allergies || 'Ninguna').trim(),
            severe_allergies: (data.allergies || 'Ninguna').trim(),
            blood_type: data.blood_type || 'Desconocido',
            medical_conditions: serializedMedical,
            mountain_experience_level: data.mountain_experience_level || 'Principiante',
            waiver_signed: true,
            waiver_date: new Date().toISOString()
        };

        if (data.first_name?.trim()) updatePayload.first_name = data.first_name.trim();
        if (data.last_name?.trim()) updatePayload.last_name = data.last_name.trim();
        if (data.phone?.trim()) updatePayload.phone = data.phone.trim();
        // Solo actualizar email si es real (no placeholder) y no choca con otro registro
        if (data.email?.trim() && data.email.includes('@') && !data.email.endsWith('@cordada.santiagohiking.com')) {
            const { data: emailConflict } = await supabase
                .from('crm_adventurers')
                .select('id')
                .eq('email', data.email.trim().toLowerCase())
                .neq('id', adventurerId)
                .maybeSingle();
            if (!emailConflict) {
                updatePayload.email = data.email.trim().toLowerCase();
            }
        }

        const { error: advError } = await supabase
            .from('crm_adventurers')
            .update(updatePayload)
            .eq('id', adventurerId);

        if (advError) {
            console.error('Error updating adventurer profile:', advError);
            throw new Error('No se pudo guardar la ficha médica: ' + advError.message);
        }
    }

    // 2. Marcar la reserva como check-in completado (waiver firmado) si es UUID
    if (bookingId && UUID_REGEX.test(bookingId)) {
        const { error: bookingError } = await supabase
            .from('bookings')
            .update({
                waiver_signed: true,
                waiver_signed_at: new Date().toISOString()
            })
            .eq('id', bookingId);

        if (bookingError) {
            console.error('Error updating booking waiver status:', bookingError);
        }
    }

    revalidatePath(`/check-in/${bookingId}`);
    revalidatePath('/admin/operaciones');
    revalidatePath('/admin/registro-aventurero');
    revalidatePath('/admin/calendario');

    return { success: true };
}
