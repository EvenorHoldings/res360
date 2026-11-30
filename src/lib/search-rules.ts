import { matchesAmenities, type AmenityKey } from './step3';
import { WALK_KMH } from './listing-facts';

/** The listing fields the hard filters read. Kept narrow so the rules are testable without the database. */
export type FilterableListing = {
  id: string; monthly_rent: number; price_on_request: boolean; room_type: string | null;
  available_from: string | null; distance_to_campus_km: number | null; distance_km: number | null;
  nsfas_verified: boolean; lgbtq_friendly: boolean; pet_friendly: boolean; accessible: boolean;
  amenities: string[] | null; lease_months: number[] | null; lat: number | null; lng: number | null;
  created_at: string; published_at: string | null; price_reduced_at: string | null; previous_monthly_rent: number | null;
};

type U<T> = T | undefined;
export type HardFilters = {
  minRent?: U<number>; maxRent?: U<number>; roomType?: U<string>; nsfas?: U<boolean>; maxDistance?: U<number>;
  amenities?: U<AmenityKey[]>; leaseMonths?: U<10 | 12>; availableBy?: U<string>;
  lgbtq?: U<boolean>; pet?: U<boolean>; accessible?: U<boolean>; maxBudget?: U<number>;
  bounds?: U<{ south: number; west: number; north: number; east: number }>;
};

export const SORTS = [
  { value: 'best', label: 'Best match' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'distance', label: 'Nearest to campus' },
  { value: 'newest', label: 'Newest' },
  { value: 'available', label: 'Available soonest' },
] as const;
export type SortKey = (typeof SORTS)[number]['value'];

/** Radius choices: walking minutes are converted at the same pace used for card walking times. */
export const RADIUS_OPTIONS = [
  { label: '5 min walk', km: +(5 / 60 * WALK_KMH).toFixed(2) },
  { label: '10 min walk', km: +(10 / 60 * WALK_KMH).toFixed(2) },
  { label: '20 min walk', km: +(20 / 60 * WALK_KMH).toFixed(2) },
  { label: '1 km', km: 1 }, { label: '3 km', km: 3 }, { label: '5 km', km: 5 },
] as const;

const distanceOf = (l: FilterableListing) => l.distance_to_campus_km ?? l.distance_km ?? null;
/** Rent is only known when the host gave a positive figure and did not mark it "on request". */
const knownRent = (l: FilterableListing) => (!l.price_on_request && l.monthly_rent > 0 ? Number(l.monthly_rent) : null);

/** Hard filters: a listing with no data for an active filter is excluded — nothing is assumed. */
export function passesFilters(l: FilterableListing, f: HardFilters): boolean {
  const rent = knownRent(l);
  if ((f.minRent != null || f.maxRent != null || f.maxBudget != null) && rent == null) return false;
  if (f.minRent != null && rent! < f.minRent) return false;
  if (f.maxRent != null && rent! > f.maxRent) return false;
  if (f.maxBudget != null && rent! > f.maxBudget) return false;
  if (f.roomType && l.room_type !== f.roomType) return false;
  if (f.nsfas && !l.nsfas_verified) return false;
  if (f.maxDistance != null) { const d = distanceOf(l); if (d == null || Number(d) > f.maxDistance) return false; }
  if (f.amenities?.length && !matchesAmenities(l.amenities, f.amenities)) return false;
  if (f.leaseMonths && !(l.lease_months ?? []).includes(f.leaseMonths)) return false;
  if (f.availableBy && (!l.available_from || l.available_from > f.availableBy)) return false;
  if (f.lgbtq && !l.lgbtq_friendly) return false;
  if (f.pet && !l.pet_friendly) return false;
  if (f.accessible && !l.accessible) return false;
  if (f.bounds) {
    if (l.lat == null || l.lng == null) return false;
    const b = f.bounds;
    if (l.lat < b.south || l.lat > b.north || l.lng < b.west || l.lng > b.east) return false;
  }
  return true;
}

/** How many filters are switched on, for the filter bar badge. */
export function activeFilterCount(f: HardFilters): number {
  return [f.minRent != null, f.maxRent != null, !!f.roomType, !!f.nsfas, f.maxDistance != null, !!f.leaseMonths, !!f.availableBy,
    !!f.lgbtq, !!f.pet, !!f.accessible, f.maxBudget != null, !!f.bounds].filter(Boolean).length + (f.amenities?.length ?? 0);
}

const last = Number.POSITIVE_INFINITY;
export function sortListings<T extends FilterableListing>(rows: T[], sort: SortKey): T[] {
  const out = [...rows];
  const time = (s: string | null) => (s ? Date.parse(s) : 0);
  if (sort === 'price_asc') out.sort((a, b) => (knownRent(a) ?? last) - (knownRent(b) ?? last));
  else if (sort === 'distance') out.sort((a, b) => (distanceOf(a) ?? last) - (distanceOf(b) ?? last));
  else if (sort === 'newest') out.sort((a, b) => time(b.published_at ?? b.created_at) - time(a.published_at ?? a.created_at));
  else if (sort === 'available') out.sort((a, b) => (a.available_from ? Date.parse(a.available_from) : last) - (b.available_from ? Date.parse(b.available_from) : last));
  else out.sort((a, b) => score(b) - score(a));
  return out;
}
/** Best match: verified NSFAS, a known distance and a known rent rank higher; ties go to the nearer residence. */
function score(l: FilterableListing) {
  const d = distanceOf(l);
  return (l.nsfas_verified ? 2 : 0) + (knownRent(l) != null ? 1 : 0) + (d != null ? 1 + Math.max(0, 5 - Number(d)) / 5 : 0);
}

const DAY = 86_400_000;
export function isNew(l: FilterableListing, now = Date.now()): boolean {
  const t = Date.parse(l.published_at ?? l.created_at);
  return Number.isFinite(t) && now - t >= 0 && now - t <= 7 * DAY;
}
export function isPriceReduced(l: FilterableListing): boolean {
  return !!l.price_reduced_at && l.previous_monthly_rent != null && Number(l.previous_monthly_rent) > Number(l.monthly_rent);
}
/** Rand amount over budget (0 = within budget); null when rent or budget is unknown. */
export function overBudget(l: FilterableListing, budget: number | null | undefined): number | null {
  const rent = knownRent(l);
  if (rent == null || budget == null || !(budget > 0)) return null;
  return Math.max(0, Math.round(rent - budget));
}
