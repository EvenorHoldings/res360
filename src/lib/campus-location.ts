import { supabase } from '@/integrations/supabase/client';

export type CampusPoint = { name: string; lat: number; lng: number };

/** Main campus coordinates for an institution name, from the seeded campuses table. Null when unknown. */
export async function campusPoint(institution: string | undefined): Promise<CampusPoint | null> {
  if (!institution) return null;
  const { data } = await supabase.from('campuses').select('name, lat, lng, is_main, institutions!inner(name)')
    .eq('institutions.name', institution).not('lat', 'is', null).not('lng', 'is', null).order('is_main', { ascending: false }).limit(1);
  const c = data?.[0];
  return c && c.lat != null && c.lng != null ? { name: c.name, lat: c.lat, lng: c.lng } : null;
}
