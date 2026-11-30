import type { Listing } from '@/lib/listings';
import { matchesAmenities } from '@/lib/step3';
type Facts = Pick<Listing,'is_demo'|'price_on_request'|'nsfas_accredited'|'nsfas_verified'|'source'|'source_url'|'last_confirmed_at'|'published_at'|'created_at'|'distance_to_campus_km'|'distance_km'|'amenities'>;
/** NSFAS wording may only say "accredited" when staff verified it. */
export function nsfasLabel(l: Facts): string | null {
  if (l.nsfas_verified && l.source_url && l.last_confirmed_at) return 'NSFAS-accredited';
  if (l.nsfas_accredited || l.nsfas_verified) return 'Host-declared';
  return null;
}
export const PRICE_ON_REQUEST = 'Contact the provider for fees and availability';
export function petFriendlyAllowed(l: {pet_friendly:boolean; residence_type:string|null; institution:string|null; pet_policy_verified:boolean; pet_policy_source_url:string|null}): boolean {
  return l.pet_friendly && l.pet_policy_verified && !!l.pet_policy_source_url?.startsWith('https://') && l.institution !== 'University of Cape Town' && ['university_leased','private_student_res','landlord_room','shared_house'].includes(l.residence_type ?? '');
}
const SOURCE: Record<string, string> = { host_submitted: 'Submitted by the host', institution_directory: 'Institution directory', admin_import: 'Res360 directory import', demo: 'Demo data' };
export function sourceLine(l: Facts): string {
  const d = l.last_confirmed_at ?? l.published_at ?? l.created_at;
  return `Source: ${SOURCE[l.source] ?? l.source} · Last checked ${new Date(d).toLocaleDateString('en-ZA')}`;
}
export function campusDistance(l: Facts): number | null { return l.distance_to_campus_km ?? l.distance_km ?? null; }

/** A steady walking pace used to turn a campus distance into a plain-minute estimate. */
export const WALK_KMH = 4.8;
/** Minutes to walk the recorded campus distance; null when no distance is recorded. */
export function walkingMinutes(l: Facts): number | null {
  const km = campusDistance(l);
  if (km == null || !Number.isFinite(km) || km < 0) return null;
  return Math.max(1, Math.round((km / WALK_KMH) * 60));
}
/** How far from campus, worded honestly: a short walk, a host-declared shuttle, or plain kilometres. */
export function campusTravelLabel(l: Facts): string | null {
  const km = campusDistance(l);
  if (km == null) return null;
  const minutes = walkingMinutes(l);
  const kmText = `${Number(km.toFixed(1))} km from campus`;
  if (minutes != null && km <= 2) return `≈ ${minutes} min walk to campus`;
  if (matchesAmenities(l.amenities, ['shuttle'])) return `Shuttle to campus · ${kmText}`;
  return kmText;
}
