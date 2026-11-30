import { useState, type FormEvent } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CityChoices, PROVINCES } from '@/components/InstitutionChoices';
import { CampusTypeahead, type CampusSelection } from '@/components/CampusTypeahead';
import { PrideIcon, PawIcon, AccessIcon } from '@/components/FeatureIcons';
import type { SearchFilters } from '@/lib/listings';

const money = (n: number) => `R ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;

/** One campus question up front; province and city ride along with the match. Everything else is optional. */
export function SearchForm({ initial = {}, onSearch, busy = false }: { initial?: SearchFilters; onSearch: (filters: SearchFilters) => void; busy?: boolean }) {
  const [query, setQuery] = useState(initial.query ?? '');
  const [province, setProvince] = useState(initial.province ?? '');
  const [city, setCity] = useState(initial.city ?? '');
  const [institution, setInstitution] = useState(initial.institution ?? '');
  const [institutionType, setInstitutionType] = useState(initial.institutionType ?? '');
  const [maxRent, setMaxRent] = useState(initial.maxRent ?? 12000);
  const [roomType, setRoomType] = useState<SearchFilters['roomType']>(initial.roomType);
  const [moveIn, setMoveIn] = useState(initial.moveIn ?? '');
  const [distance, setDistance] = useState(initial.maxDistance);
  const [nsfas, setNsfas] = useState(initial.nsfas ?? false);
  const [lgbtq, setLgbtq] = useState(initial.lgbtq ?? false);
  const [pet, setPet] = useState(initial.pet ?? false);
  const [accessible, setAccessible] = useState(initial.accessible ?? false);

  const picked = (selection: CampusSelection | null) => {
    if (!selection) { setInstitution(''); setProvince(''); setCity(''); return; }
    setInstitution(selection.institution);
    setProvince(selection.province);
    setCity(selection.city);
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch({ query, province, city, institutionType, institution, maxRent, roomType, moveIn, maxDistance: distance, nsfas, lgbtq, pet, accessible });
  }

  const input = 'min-h-11 w-full rounded-sm border border-input bg-background px-3 text-foreground';
  const chips = [
    { id: 'lgbtq', label: 'LGBTQ+ friendly', Icon: PrideIcon, on: lgbtq, set: setLgbtq },
    { id: 'pet', label: 'Pet friendly', Icon: PawIcon, on: pet, set: setPet },
    { id: 'accessible', label: 'Special needs accessible', Icon: AccessIcon, on: accessible, set: setAccessible },
  ] as const;

  return (
    <form onSubmit={submit} role="search" className="rounded-lg border border-photo-line bg-photo-panel p-4 text-left shadow-lg backdrop-blur-[14px] sm:p-6">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <CampusTypeahead initialInstitution={institution} onSelect={picked} idPrefix="search"
          inputClassName="min-h-11 w-full rounded-sm border border-input bg-background px-3 pr-9 text-foreground" />
        <Button type="submit" disabled={busy} className="min-h-11 bg-photo-action px-6 text-photo-ink hover:bg-photo-action/90">
          {busy ? 'Searching…' : 'Search'}
        </Button>
      </div>

      <div className="mt-5 grid gap-4 border-t border-photo-line pt-5 sm:grid-cols-3">
        <label className="text-sm">
          Budget: <strong>{money(maxRent)}</strong> / month
          <input type="range" min="1000" max="12000" step="500" value={maxRent} onChange={(e) => setMaxRent(Number(e.target.value))} className="mt-3 w-full accent-primary" />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <Checkbox checked={nsfas} onCheckedChange={(v) => setNsfas(v === true)} /> NSFAS-accredited
        </label>
        <label className="text-sm">Room type
          <select value={roomType ?? ''} onChange={(e) => setRoomType((e.target.value || undefined) as SearchFilters['roomType'])} className={`${input} mt-1`}>
            <option value="">Any</option>
            <option value="single">Single</option>
            <option value="sharing">Shared</option>
          </select>
        </label>
      </div>

      <div role="group" aria-label="Inclusive features" className="mt-4 flex flex-wrap gap-2">
        {chips.map(({ id, label, Icon, on, set }) => (
          <Button key={id} type="button" variant={on ? 'default' : 'outline'} aria-pressed={on}
            onClick={() => set(!on)} className="min-h-11 rounded-sm">
            <Icon /> {label}
          </Button>
        ))}
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold"><SlidersHorizontal className="mr-1 inline h-4 w-4" aria-hidden="true" /> More filters</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm">Province
            <select value={province} onChange={(e) => { setProvince(e.target.value); setCity(''); setInstitution(''); }} className={`${input} mt-1`}>
              <option value="">All provinces</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="text-sm">City / Town
            <select value={city} onChange={(e) => { setCity(e.target.value); setInstitution(''); }} className={`${input} mt-1`}>
              <option value="">Any city in this province</option><CityChoices province={province} />
            </select>
          </label>
          <label className="text-sm">Institution type
            <select value={institutionType} onChange={(e) => { setInstitutionType(e.target.value); setInstitution(''); }} className={`${input} mt-1`}>
              <option value="">All types</option>{['Public University', 'TVET College', 'Private Institution'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="text-sm">Move-in month
            <input type="month" value={moveIn.slice(0, 7)} onChange={(e) => setMoveIn(e.target.value ? `${e.target.value}-01` : '')} className={`${input} mt-1`} />
          </label>
          <label className="text-sm">Max campus distance
            <select value={distance ?? ''} onChange={(e) => setDistance(e.target.value ? Number(e.target.value) : undefined)} className={`${input} mt-1`}>
              <option value="">Any</option>{[0.5, 1, 2, 5].map((n) => <option key={n} value={n}>{n} km</option>)}
            </select>
          </label>
        </div>
      </details>

      <p className="mt-3 text-xs opacity-75">Every listing checked before it goes live.</p>
    </form>
  );
}
