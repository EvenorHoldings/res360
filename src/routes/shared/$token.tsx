import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { PageBody } from '@/components/SiteFrame';
import { ListingCard } from '@/components/ListingCard';
import { supabase } from '@/integrations/supabase/client';
import type { Listing } from '@/lib/listings';

export const Route = createFileRoute('/shared/$token')({
  head: () => ({ meta: [{ title: 'Shared residences | Res360' }, { name: 'robots', content: 'noindex' }] }),
  component: SharedPage,
});

function SharedPage() {
  const { token } = Route.useParams();
  const [state, setState] = useState<{ title: string; rows: Listing[] } | 'missing' | null>(null);
  useEffect(() => { void (async () => {
    const { data } = await supabase.rpc('shared_list', { _token: token });
    const hit = data?.[0];
    if (!hit) { setState('missing'); return; }
    const ids = hit.listing_ids ?? [];
    const { data: rows } = ids.length ? await supabase.from('listings').select('*').in('id', ids) : { data: [] };
    setState({ title: hit.title, rows: (rows ?? []) as Listing[] });
  })(); }, [token]);

  if (state === null) return <PageBody title="Shared residences"><p>Loading…</p></PageBody>;
  if (state === 'missing') return <PageBody title="Link not available"><p>This share link has been switched off or does not exist. <Link to="/search" className="underline">Find a room</Link>.</p></PageBody>;
  return <PageBody title={state.title}>
    <p className="text-sm">Read-only list shared with you. Only residences currently live on Res360 are shown.</p>
    {state.rows.length === 0 ? <p>No live residences in this list right now.</p>
      : <div className="grid max-w-none gap-4 sm:grid-cols-2">{state.rows.map((l) => <ListingCard key={l.id} listing={l} />)}</div>}
  </PageBody>;
}
