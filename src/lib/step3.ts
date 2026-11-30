/** Step 3 helpers: amenity matching, WhatsApp links and no-result search records. */
export const AMENITY_FILTERS = [
  { key: 'power', label: 'Backup power / inverter', words: ['backup power', 'inverter', 'generator', 'solar', 'ups', 'load shedding', 'load-shedding'] },
  { key: 'wifi', label: 'Fibre / Wi-Fi', words: ['wi-fi', 'wifi', 'fibre', 'fiber', 'internet'] },
  { key: 'security', label: '24-hour security', words: ['24-hour security', '24 hour security', '24/7 security', '24hr security', 'security guard', 'guarded'] },
  { key: 'furnished', label: 'Furnished', words: ['furnished'] },
  { key: 'utilities', label: 'Utilities included', words: ['utilities included', 'water and electricity included', 'electricity included', 'all inclusive', 'all-inclusive'] },
  { key: 'meals', label: 'Meals included', words: ['meals included', 'meal plan', 'catering', 'meals provided', 'three meals', 'breakfast and dinner', 'in-house chef'] },
  { key: 'shuttle', label: 'Shuttle to campus', words: ['shuttle', 'campus shuttle', 'shuttle service', 'shuttle to campus'] },
] as const;
export type AmenityKey = (typeof AMENITY_FILTERS)[number]['key'];

/** Which amenity filters this host's own amenity text satisfies. Used for card badges. */
export function matchedAmenityKeys(amenities: readonly string[] | null | undefined): AmenityKey[] {
  return AMENITY_FILTERS.filter((a) => matchesAmenities(amenities, [a.key])).map((a) => a.key);
}

/** True when the host's amenity list mentions every requested amenity. "Unfurnished" never counts as furnished. */
export function matchesAmenities(amenities: readonly string[] | null | undefined, wanted: readonly AmenityKey[]): boolean {
  if (!wanted.length) return true;
  const text = (amenities ?? []).join(' | ').toLowerCase().replace(/unfurnished|semi-furnished/g, '');
  return wanted.every((k) => AMENITY_FILTERS.find((a) => a.key === k)!.words.some((w) => text.includes(w)));
}

/** Converts a South African number to 27XXXXXXXXX, or null when it is not a valid mobile/landline. */
export function normaliseSaNumber(input: string): string | null {
  const d = input.replace(/[\s()-]/g, '').replace(/^\+/, '');
  const n = d.startsWith('0') ? `27${d.slice(1)}` : d;
  return /^27[0-9]{9}$/.test(n) ? n : null;
}

/** wa.me message link to a host who opted in; null when no valid public number. */
export function whatsappContactUrl(number: string | null | undefined, title: string, url: string): string | null {
  if (!number || !/^27[0-9]{9}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hi, I found "${title}" on Res360 (${url}). Is it still available?`)}`;
}

/** wa.me share link with no recipient: never contains a phone number. */
export function whatsappShareUrl(title: string, url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${title} on Res360: ${url}`)}`;
}

/** Anonymous filter combination for the no-result report: typed search text is never kept. */
export function searchMissPayload(f: Record<string, unknown>, amenities: readonly string[]) {
  const out: Record<string, unknown> = {};
  for (const k of ['province', 'city', 'institutionType', 'institution', 'roomType']) if (typeof f[k] === 'string' && f[k]) out[k] = f[k];
  for (const k of ['maxRent', 'maxDistance']) if (typeof f[k] === 'number') out[k] = f[k];
  for (const k of ['nsfas', 'lgbtq', 'pet', 'accessible']) if (f[k] === true) out[k] = true;
  if (amenities.length) out['amenities'] = [...amenities];
  return out;
}
