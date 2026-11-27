import { ClientOnly, createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense, useMemo, useState } from 'react';
import { AiMatcher } from '@/components/AiMatcher';
import { Button } from '@/components/ui/button';
import { List, Map } from 'lucide-react';
import { toMapPoints } from '@/lib/geo';
import { SiteFrame } from '@/components/SiteFrame';
import { SearchForm } from '@/components/SearchForm';
import { ListingCard } from '@/components/ListingCard';
import { Skeleton } from '@/components/ui/skeleton';
import { searchListings, type Listing, type SearchFilters } from '@/lib/listings';
import { pageHead } from '@/lib/page-head';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import { supabase } from '@/integrations/supabase/client';
import { AMENITY_FILTERS, matchesAmenities, searchMissPayload, type AmenityKey } from '@/lib/step3';

const ListingsMap = lazy(() => import('@/components/ListingsMap'));

export const Route = createFileRoute('/search')({
  head: () => pageHead('Find a room | Res360', 'Search approved student accommodation by province, campus, price and inclusive features.', '/search'),
  component: SearchPage,
});

function SearchPage() {
  const [filters, setFilters] = useState<SearchFilters>({});
  const [sort, setSort] = useState('newest');
  const [rows, setRows] = useState<Listing[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState<'list' | 'map'>('list');
  const flags = useFeatureFlags(['amenity_filters_v2', 'no_result_report']);
  const [amen, setAmen] = useState<AmenityKey[]>([]);
  const shown = useMemo(() => rows && (flags['amenity_filters_v2'] ? rows.filter((l) => matchesAmenities(l.amenities, amen)) : rows), [rows, amen, flags]);
  const points = useMemo(() => toMapPoints(shown ?? []), [shown]);
  async function run(next: SearchFilters, nextSort = sort, nextAmen = amen) {
    setFilters(next); setBusy(true); setError('');
    try { const found = await searchListings({ ...next, sort: nextSort }); setRows(found); const active = flags['amenity_filters_v2'] ? nextAmen : []; if (flags['no_result_report'] && !found.some((l) => matchesAmenities(l.amenities, active))) void supabase.rpc('record_search_miss', { _filters: searchMissPayload(next, active) as never }); } catch { setError('Search is unavailable right now. Please try again.'); setRows([]); }
    setBusy(false);
  }
  return (
    <SiteFrame>
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-4xl">Find a room</h1>
        <AiMatcher />
        <SearchForm onSearch={(f) => run(f)} busy={busy} />
        {flags['amenity_filters_v2'] && <details className="mt-4"><summary className="cursor-pointer text-sm font-semibold">More filters</summary><div role="group" aria-label="Amenities" className="mt-3 flex flex-wrap gap-2">{AMENITY_FILTERS.map((a) => { const on = amen.includes(a.key); return <Button key={a.key} type="button" variant={on ? 'default' : 'outline'} aria-pressed={on} className="min-h-11" onClick={() => { const next = on ? amen.filter((k) => k !== a.key) : [...amen, a.key]; setAmen(next); if (rows) void run(filters, sort, next); }}>{a.label}</Button>; })}</div><p className="mt-2 text-xs opacity-75">Based on what hosts list; not checked by Res360.</p></details>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm">{error || (shown ? `${shown.length} ${shown.length === 1 ? 'residence' : 'residences'} found` : 'Choose filters and search to see residences.')}</p>
          <div className="flex flex-wrap items-center gap-3"><div role="group" aria-label="Results view" className="inline-flex rounded-sm border border-border p-1">{(['list', 'map'] as const).map((v) => <Button key={v} variant={view === v ? 'default' : 'ghost'} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="min-h-9 rounded-sm px-4 text-sm">{v === 'list' ? <List/> : <Map/>}{v === 'list' ? 'List' : 'Map'}</Button>)}</div>
          <label className="text-sm">Sort by{' '}
            <select value={sort} onChange={(e) => { setSort(e.target.value); if (rows) void run(filters, e.target.value); }} className="ml-1 min-h-11 rounded-sm border border-input bg-background px-3 text-foreground">
              <option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="distance">Distance to campus</option>
            </select>
          </label></div>
        </div>
        {view === 'map' && !busy && <div className="mt-6"><ClientOnly fallback={<Skeleton className="h-[420px] rounded-[14px] bg-photo-glass" />}><Suspense fallback={<Skeleton className="h-[420px] rounded-[14px] bg-photo-glass" />}><ListingsMap points={points} /></Suspense></ClientOnly>{rows && points.some((p) => p.approximate) && <p className="mt-2 text-xs opacity-75">Some pins show the province centre because the host has not set an exact location.</p>}{!rows && <p className="mt-2 text-sm">Search to place residences on the map.</p>}</div>}
        <div className={`mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          {busy ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-44 rounded-[14px] bg-photo-glass" />) : shown?.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
        {!busy && shown?.length === 0 && !error && <p className="mt-8 rounded-[14px] border border-photo-line bg-photo-panel p-6 text-center">No residences match yet. Try fewer filters or another province.</p>}
      </main>
    </SiteFrame>
  );
}
