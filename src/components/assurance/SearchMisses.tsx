import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/** Admin report of anonymous filter combinations that returned no residences. */
export function SearchMisses() {
  const [rows, setRows] = useState<{ key: string; n: number }[] | null>(null);
  useEffect(() => {
    void supabase.from('search_misses').select('filters').order('created_at', { ascending: false }).limit(1000).then(({ data, error }) => {
      if (error) { setRows([]); return; }
      const counts: Record<string, number> = {};
      for (const r of data ?? []) { const f = r.filters as Record<string, unknown>; const key = Object.entries(f).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`).join(' · ') || 'No filters'; counts[key] = (counts[key] ?? 0) + 1; }
      setRows(Object.entries(counts).map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n).slice(0, 50));
    });
  }, []);
  return <section className="mb-8 rounded-sm border border-border bg-card p-5"><h2 className="text-xl font-semibold">No-result searches</h2>
    <p className="text-sm text-muted-foreground">Anonymous filter combinations only; typed search text and visitor identity are never stored. Kept 180 days.</p>
    {rows === null ? <p className="mt-2 text-sm">Loading…</p> : rows.length === 0 ? <p className="mt-2 text-sm">No records yet, or this report needs an admin with two-step sign-in.</p> :
      <ul className="mt-3 space-y-1 text-sm">{rows.map((r) => <li key={r.key} className="flex justify-between gap-4 border-b border-border py-1"><span className="min-w-0">{r.key}</span><span className="shrink-0 tabular-nums">{r.n}</span></li>)}</ul>}
  </section>;
}
