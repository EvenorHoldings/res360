import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type PublicSettings = {
  information_officer_name?: string | null; information_officer_email?: string | null;
  office_bearers?: string | null; legal_service_address?: string | null; complaints_email?: string | null;
  legal_review_complete?: boolean; legal_last_updated?: string | null; pricing_host_note?: string | null;
  nsfas_deposit_source_url?: string | null; nsfas_accommodation_allowance?: number | null;
  emergency_contacts?: { label: string | null; number: string | null }[];
};
export const DEFAULT_PRICING_NOTE = 'Res360 is free to use. Any future paid options will be announced here before they apply.';
/** Public, admin-editable settings. Missing or failing = empty (pages fall back to safe defaults). */
export function usePublicSettings(): PublicSettings {
  const q = useQuery({ queryKey: ['public-site-settings'], staleTime: 300_000, queryFn: async () => {
    const { data } = await supabase.rpc('public_site_settings'); return (data ?? {}) as PublicSettings; } });
  return q.data ?? {};
}
export function formatLegalDate(d?: string | null) {
  return d ? new Date(`${d}T00:00:00Z`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
}
