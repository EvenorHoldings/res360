import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { petFriendlyAllowed } from './listing-facts';
import { passesFilters, sortListings, type HardFilters, type SortKey } from './search-rules';
import type { AmenityKey } from './step3';
export type Listing = Tables<'listings'>;
export type RoomType = 'single' | 'sharing' | 'studio' | 'bachelor';
type U<T> = T | undefined;
export type SearchFilters = { query?: U<string>; province?: U<string>; city?: U<string>; institutionType?: U<string>; institution?: U<string>; minRent?: U<number>; maxRent?: U<number>; roomType?: U<RoomType>; moveIn?: U<string>; maxDistance?: U<number>; nsfas?: U<boolean>; lgbtq?: U<boolean>; pet?: U<boolean>; accessible?: U<boolean>; amenities?: U<AmenityKey[]>; leaseMonths?: U<10 | 12>; sort?: U<SortKey> };

/** Location matching runs in the database; every other filter is a hard filter in search-rules (unknown values never pass). */
export async function fetchLocationListings(filters: SearchFilters): Promise<Listing[]> {
  const args:Record<string,string>={};
  if(filters.province)args['_province']=filters.province;
  if(filters.city)args['_city']=filters.city;
  if(filters.institution)args['_institution']=filters.institution;
  if(filters.institutionType)args['_type']=filters.institutionType;
  if(filters.query?.trim())args['_query']=filters.query.trim();
  const {data,error}=await supabase.rpc('search_location_listings',args);
  if(error)throw error;
  return ((data??[]) as Listing[]).map(l=>({...l,pet_friendly:petFriendlyAllowed(l)}));
}
export function toHardFilters(f: SearchFilters, extra: Partial<HardFilters> = {}): HardFilters {
  return { minRent: f.minRent, maxRent: f.maxRent, roomType: f.roomType, nsfas: f.nsfas, maxDistance: f.maxDistance, amenities: f.amenities,
    leaseMonths: f.leaseMonths, availableBy: f.moveIn || undefined, lgbtq: f.lgbtq, pet: f.pet, accessible: f.accessible, ...extra };
}
export function refine(rows: Listing[], f: SearchFilters, extra: Partial<HardFilters> = {}) {
  return sortListings(rows.filter((l) => passesFilters(l, toHardFilters(f, extra))), f.sort ?? 'best').slice(0, 60);
}
export async function searchListings(filters: SearchFilters) {
  return refine(await fetchLocationListings(filters), filters);
}
export const zar = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 });
