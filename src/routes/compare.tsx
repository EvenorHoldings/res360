import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { PageBody } from '@/components/SiteFrame';
import { supabase } from '@/integrations/supabase/client';
import { zar, type Listing } from '@/lib/listings';
import { campusTravelLabel, nsfasLabel, PRICE_ON_REQUEST, sourceLine } from '@/lib/listing-facts';
import { AMENITY_FILTERS, matchesAmenities } from '@/lib/step3';
import { cleanIds, COMPARE_MAX, setCompareList } from '@/lib/saved-store';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/compare')({
  validateSearch: (s: Record<string, unknown>) => ({ ids: typeof s['ids'] === 'string' ? s['ids'] : '' }),
  head: () => pageHead('Compare residences | Res360', 'Compare up to three residences side by side.', '/compare'),
  component: ComparePage,
});

const dash = '—';

function ComparePage() {
  const { ids } = Route.useSearch();
  const wanted = cleanIds(ids.split(','), COMPARE_MAX);
  const key = wanted.join(',');
  const [rows, setRows] = useState<Listing[] | null>(null);
  useEffect(() => {
    if (!wanted.length) { setRows([]); return; }
    void supabase.from('listings').select('*').in('id', wanted).then(({ data }) => {
      const list = (data ?? []) as Listing[];
      setRows(wanted.map((id) => list.find((l) => l.id === id)).filter(Boolean) as Listing[]);
    });
  }, [key]);

  const lines: [string, (l: Listing) => string][] = [
    ['Rent', (l) => l.price_on_request ? PRICE_ON_REQUEST : `${zar.format(l.monthly_rent)} / month`],
    ['Area', (l) => `${l.location}, ${l.province}`],
    ['Campus', (l) => l.institution ?? dash],
    ['Distance', (l) => campusTravelLabel(l) ?? 'Unknown'],
    ['Room type', (l) => l.room_type ?? dash],
    ['Available from', (l) => l.available_from ?? dash],
    ['NSFAS', (l) => nsfasLabel(l) ?? 'Not stated'],
    ...AMENITY_FILTERS.map((a) => [a.label, (l: Listing) => matchesAmenities(l.amenities, [a.key]) ? 'Yes' : 'Not stated'] as [string, (l: Listing) => string]),
    ['Accessible', (l) => l.accessible ? 'Yes' : 'Not stated'],
    ['Source', (l) => sourceLine(l)],
  ];

  return <PageBody title="Compare residences">
    {rows === null ? <p>Loading…</p>
      : rows.length === 0 ? <p>Nothing to compare yet. Tap “Compare” on up to three residences in <Link to="/search" className="underline">search</Link>.</p>
      : <div className="-mx-4 max-w-none overflow-x-auto sm:mx-0"><table className="w-full min-w-[560px] border-collapse text-sm">
          <thead><tr><th className="p-2 text-left" scope="col"><span className="sr-only">Detail</span></th>
            {rows.map((l) => <th key={l.id} scope="col" className="p-2 text-left align-bottom"><Link to="/listing/$id" params={{ id: l.id }} className="font-semibold underline">{l.title}</Link></th>)}</tr></thead>
          <tbody>{lines.map(([label, get]) => <tr key={label} className="border-t border-border">
            <th scope="row" className="p-2 text-left font-medium">{label}</th>
            {rows.map((l) => <td key={l.id} className="p-2">{get(l)}</td>)}</tr>)}</tbody>
        </table>
        {rows.length < wanted.length && <p className="mt-3 text-sm">Some residences are no longer listed and were left out.</p>}
        <button type="button" className="mt-4 text-sm underline" onClick={() => setCompareList([])}>Clear compare list</button>
      </div>}
  </PageBody>;
}
