export interface SocorroAndinoProfile {
  rut: string;
  birth_date: string;
  nationality: string;
  sex: string;
  weight_kg: string;
  height_cm: string;
  address_or_lodging: string;
  health_insurance: string;
  medications: string;
  surgeries_or_injuries: string;
  altitude_sickness_history: string;
  dietary_restrictions: string;
  chronic_conditions: string;
}

export const EMPTY_SOCORRO_PROFILE: SocorroAndinoProfile = {
  rut: '',
  birth_date: '',
  nationality: '',
  sex: '',
  weight_kg: '',
  height_cm: '',
  address_or_lodging: '',
  health_insurance: '',
  medications: 'Ninguno',
  surgeries_or_injuries: 'Ninguna',
  altitude_sickness_history: 'No',
  dietary_restrictions: 'Ninguna',
  chronic_conditions: 'Ninguna',
};

const CSA_JSON_MARKER = '<!--CSA_JSON:';
const CSA_JSON_END = '-->';

/**
 * Serializes full Cuerpo de Socorro Andino (CSA) fields into crm_adventurers.medical_conditions
 * keeping it human-readable AND losslessly parseable without requiring DB DDL changes.
 */
export function serializeSocorroAndinoProfile(profile: SocorroAndinoProfile): string {
  const summaryLines = [
    profile.rut ? `RUT/Pasaporte: ${profile.rut}` : null,
    profile.birth_date ? `Fecha Nac.: ${profile.birth_date}` : null,
    profile.nationality ? `Nacionalidad: ${profile.nationality}` : null,
    profile.sex ? `Sexo: ${profile.sex}` : null,
    profile.weight_kg ? `Peso: ${profile.weight_kg} kg` : null,
    profile.height_cm ? `Estatura: ${profile.height_cm} cm` : null,
    profile.health_insurance ? `Previsión/Seguro: ${profile.health_insurance}` : null,
    profile.address_or_lodging ? `Domicilio/Alojamiento: ${profile.address_or_lodging}` : null,
    profile.chronic_conditions ? `Patologías: ${profile.chronic_conditions}` : null,
    profile.medications ? `Medicamentos: ${profile.medications}` : null,
    profile.surgeries_or_injuries ? `Cirugías/Lesiones: ${profile.surgeries_or_injuries}` : null,
    profile.altitude_sickness_history ? `Antecedentes Altura/Desmayos: ${profile.altitude_sickness_history}` : null,
    profile.dietary_restrictions ? `Restricciones Alimentarias: ${profile.dietary_restrictions}` : null,
  ].filter(Boolean);

  return `${summaryLines.join(' | ')}\n${CSA_JSON_MARKER}${JSON.stringify(profile)}${CSA_JSON_END}`;
}

/**
 * Parses either structured CSA_JSON or legacy "RUT/Doc: ... | Condición: ..." text.
 */
export function parseSocorroAndinoProfile(raw?: string | null): SocorroAndinoProfile {
  const result: SocorroAndinoProfile = { ...EMPTY_SOCORRO_PROFILE };
  if (!raw) return result;

  const markerIdx = raw.indexOf(CSA_JSON_MARKER);
  if (markerIdx !== -1) {
    const start = markerIdx + CSA_JSON_MARKER.length;
    const end = raw.indexOf(CSA_JSON_END, start);
    if (end !== -1) {
      try {
        const parsed = JSON.parse(raw.slice(start, end));
        return { ...result, ...parsed };
      } catch {
        // fall back to legacy regex parsing below
      }
    }
  }

  // Legacy format: "RUT/Doc: Av989860 | Condición: Ninguna"
  const rutMatch = raw.match(/RUT\/(?:Doc|Pasaporte):\s*([^|\n]+)/i);
  if (rutMatch) result.rut = rutMatch[1].trim();

  const condMatch = raw.match(/Condici[oó]n:\s*([^|\n]+)/i);
  if (condMatch) result.chronic_conditions = condMatch[1].trim();

  if (!rutMatch && !condMatch && raw.trim()) {
    result.chronic_conditions = raw.trim();
  }

  return result;
}

export function isSocorroAndinoComplete(raw?: string | null): boolean {
  const p = parseSocorroAndinoProfile(raw);
  return Boolean(
    p.rut.trim().length >= 4 &&
    p.weight_kg.trim().length >= 2 &&
    p.height_cm.trim().length >= 2 &&
    p.birth_date.trim().length >= 4 &&
    p.nationality.trim().length >= 2 &&
    p.health_insurance.trim().length >= 2
  );
}

export function stripCsaJsonMarker(raw?: string | null): string {
  if (!raw) return '';
  const idx = raw.indexOf(CSA_JSON_MARKER);
  return (idx !== -1 ? raw.slice(0, idx) : raw).trim();
}
