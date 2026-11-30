import { ClientOnly, createFileRoute, Link } from '@tanstack/react-router';
import { lazy, Suspense, useMemo, useState } from 'react';
import { List, Map, SlidersHorizontal } from 'lucide-react';
import { AiMatcher } from '@/components/AiMatcher';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { toMapPoints } from '@/lib/geo';
import { SiteFrame } from '@/components/SiteFrame';
import { SearchForm } from '@/components/SearchForm';
import { ListingCard } from '@/components/ListingCard';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchLocationListings, refine, toHardFilters, zar, type Listing, type SearchFilters } from '@/lib/listings';
import { activeFilterCount, SORTS, type SortKey } from '@/lib/search-rules';
import { campusPoint, type CampusPoint } from '@/lib/campus-location';
import type { MapBounds } from '@/components/ListingsMap';
import { pageHead } from '@/lib/page-head';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import { useBudget } from '@/hooks/use-budget';
import { supabase } from '@/integrations/supabase/client';
import { searchMissPayload } from '@/lib/step3';

const ListingsMap = lazy(() => import('@/components/ListingsMap'));

export const Route = createFileRoute('/search')({
  head: () => pageHead('Find a room | Res360', 'Search approved student accommodation by province, campus, price and inclusive features.', '/search'),
  component: SearchPage,
});

function SearchPage() {
  const [filters, setFilters] = useState<SearchFilters>({ sort: 'best' });
  const [raw, setRaw] = useState<Listing[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [campus, setCampus] = useState<CampusPoint | null>(null);
  const [bounds, setBounds] = useState<MapBounds | undefined>();
  const [budgetOnly, setBudgetOnly] = useState(false);
  const { budget, signedIn, loaded, save } = useBudget();
  const myBudget = budget?.monthly_budget_zar ?? null;
  const flags = useFeatureFlags(['no_result_report']);

  const extra = { bounds, maxBudget: budgetOnly && myBudget ? myBudget : undefined };
  const shown = useMemo(() => (raw ? refine(raw, filters, extra) : null), [raw, filters, bounds, budgetOnly, myBudget]); // eslint-disable-line react-hooks/exhaustive-deps
  const points = useMemo(() => toMapPoints(shown ?? []), [shown]);
  const count = activeFilterCount(toHardFilters(filters, extra));

  async function run(next: SearchFilters) {
    const merged = { ...next, sort: filters.sort };
    setFilters(merged); setBounds(undefined); setBusy(true); setError(''); setSheetOpen(false);
    try {
      const [found, c] = await Promise.all([fetchLocationListings(merged), campusPoint(merged.institution)]);
      setRaw(found); setCampus(c);
      if (flags['no_result_report'] && refine(found, merged).length === 0) void supabase.rpc('record_search_miss', { _filters: searchMissPayload(merged, merged.amenities ?? []) as never });
    } catch { setError('Search is unavailable right now. Please try again.'); setRaw([]); }
    setBusy(false);
  }

  const form = <SearchForm key={JSON.stringify(filters)} initial={filters} onSearch={run} busy={busy} />;
  const status = error || (shown ? `${shown.length} ${shown.length === 1 ? 'residence' : 'residences'} found` : 'Choose filters and search to see residences.');

  return (
    <SiteFrame>
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-4xl">Find a room</h1>
        <AiMatcher />
        <div className="hidden md:block">{form}</div>

        <div className="sticky top-0 z-[600] -mx-4 mt-6 border-b border-photo-line bg-background/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" className="min-h-11 md:hidden" onClick={() => setSheetOpen(true)}>
                <SlidersHorizontal aria-hidden="true" /> Filters{count > 0 && <span className="ml-1 rounded-full bg-primary px-2 text-xs text-primary-foreground">{count}</span>}
              </Button>
              <p role="status" className="text-sm">{status}{count > 0 && <span className="ml-2 hidden rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground md:inline">{count} {count === 1 ? 'filter' : 'filters'} on</span>}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label="Results view" className="inline-flex rounded-sm border border-border p-1 lg:hidden">
                {(['list', 'map'] as const).map((v) => <Button key={v} variant={view === v ? 'default' : 'ghost'} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="min-h-9 rounded-sm px-4 text-sm">{v === 'list' ? <List /> : <Map />}{v === 'list' ? 'List' : 'Map'}</Button>)}
              </div>
              <label className="text-sm">Sort by{' '}
                <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as SortKey })} className="ml-1 min-h-11 rounded-sm border border-input bg-background px-3 text-foreground">
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
            </div>
          </div>
          <BudgetRow loaded={loaded} signedIn={signedIn} budget={myBudget} allowance={budget?.allowance_zar ?? null} on={budgetOnly} setOn={setBudgetOnly} save={save} />
          {bounds && <p className="mt-2 text-xs">Showing this map area only. <button type="button" className="underline" onClick={() => setBounds(undefined)}>Clear map area</button></p>}
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
            <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
            <div className="p-4">{form}</div>
          </SheetContent>
        </Sheet>

        <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-6">
          <div className={view === 'map' ? 'hidden lg:block' : ''}>
            <div className="grid gap-4 sm:grid-cols-2">
              {busy ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-44 rounded-[14px] bg-photo-glass" />) : shown?.map((l) => <ListingCard key={l.id} listing={l} budget={myBudget} distanceFilterOn={filters.maxDistance != null} />)}
            </div>
            {!busy && shown?.length === 0 && !error && <p className="mt-2 rounded-[14px] border border-photo-line bg-photo-panel p-6 text-center">{count > 0 ? <>No residences match every filter. Try turning one filter off{bounds ? ' or clearing the map area' : ''}.</> : 'No approved residences here yet. Try another campus or province.'}</p>}
          </div>
          <div className={view === 'map' ? 'block' : 'hidden lg:block'}>
            <div className="lg:sticky lg:top-28">
              <ClientOnly fallback={<Skeleton className="h-[420px] rounded-[14px] bg-photo-glass lg:h-[70vh]" />}>
                <Suspense fallback={<Skeleton className="h-[420px] rounded-[14px] bg-photo-glass lg:h-[70vh]" />}>
                  <ListingsMap points={points} campus={campus} onSearchArea={setBounds} className="h-[420px] lg:h-[70vh]" />
                </Suspense>
              </ClientOnly>
              {shown && points.some((p) => p.approximate) && <p className="mt-2 text-xs opacity-75">Faded pins show the province centre because the host has not set an exact location.</p>}
              {!raw && <p className="mt-2 text-sm">Search to place residences on the map.</p>}
            </div>
          </div>
        </div>
      </main>
    </SiteFrame>
  );
}

function BudgetRow({ loaded, signedIn, budget, allowance, on, setOn, save }: {
  loaded: boolean; signedIn: boolean; budget: number | null; allowance: number | null; on: boolean; setOn: (v: boolean) => void;
  save: (b: { monthly_budget_zar: number | null; allowance_zar: number | null }) => Promise<string>;
}) {
  const [editing, setEditing] = useState(false);
  const [b, setB] = useState(budget ? String(budget) : '');
  const [a, setA] = useState(allowance ? String(allowance) : '');
  const [msg, setMsg] = useState('');
  if (!loaded) return null;
  if (!signedIn) return <p className="mt-2 text-xs"><Link to="/login" className="underline">Sign in</Link> to save a monthly budget and see which rooms fit it.</p>;
  if (editing || budget == null) return <form className="mt-3 flex flex-wrap items-end gap-3 text-sm" onSubmit={async (e) => {
    e.preventDefault();
    const nb = Number(b), na = a.trim() ? Number(a) : null;
    if (!(nb > 0) || nb > 200000 || (na != null && !(na >= 0 && na <= 200000))) { setMsg('Enter amounts in rand, up to R200 000.'); return; }
    const err = await save({ monthly_budget_zar: Math.round(nb), allowance_zar: na == null ? null : Math.round(na) });
    setMsg(err); if (!err) setEditing(false);
  }}>
    <label>My monthly budget (R)<input type="number" min="1" value={b} onChange={(e) => setB(e.target.value)} className="mt-1 block min-h-11 w-36 rounded-sm border border-input bg-background px-3" /></label>
    <label>Monthly allowance (R, optional)<input type="number" min="0" value={a} onChange={(e) => setA(e.target.value)} className="mt-1 block min-h-11 w-36 rounded-sm border border-input bg-background px-3" /></label>
    <Button type="submit" className="min-h-11">Save budget</Button>
    {budget != null && <Button type="button" variant="ghost" className="min-h-11" onClick={() => setEditing(false)}>Cancel</Button>}
    {msg && <span role="alert" className="text-destructive">{msg}</span>}
  </form>;
  return <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
    <label className="flex min-h-11 items-center gap-2"><Switch checked={on} onCheckedChange={setOn} /> Only show rooms within my budget ({zar.format(budget)})</label>
    <button type="button" className="text-xs underline" onClick={() => setEditing(true)}>Edit budget</button>
  </div>;
}
