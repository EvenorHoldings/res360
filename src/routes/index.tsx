import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { SiteFrame } from '@/components/SiteFrame';
import { ResidenceHero } from '@/components/ResidenceHero';
import { ArrowUpRight, Search, MapPin, Building2, Calculator } from 'lucide-react';
import { RentCalculator } from '@/components/RentCalculator';
import { CampusTypeahead, type CampusSelection } from '@/components/CampusTypeahead';
import { CampusesCovered } from '@/components/CampusesCovered';
import { searchListings, type Listing } from '@/lib/listings';
import { campusTravelLabel, nsfasLabel } from '@/lib/listing-facts';
import { pageHead } from '@/lib/page-head';
import { ListingSubmitForm } from '@/components/ListingSubmitForm';
import { PrideIcon, PawIcon, AccessIcon } from '@/components/FeatureIcons';
import type { ComponentType } from 'react';

export const Route = createFileRoute('/')({ head: () => ({ ...pageHead('Res360 | Student Accommodation in South Africa', 'Find safe, affordable, inclusive student accommodation across all nine South African provinces.', '/'), scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Res360', url: 'https://www.res360.org', logo: 'https://www.res360.org/og-image.png', parentOrganization: { '@type': 'Organization', name: 'Evenor Holdings', url: 'https://www.evenor.org' } }) }] }), component: Index });
type FilterKey = 'lgbtq' | 'pet' | 'accessible';
const FILTERS: { id: FilterKey; icon: ComponentType; label: string }[] = [
  { id: 'lgbtq', icon: PrideIcon, label: 'LGBTQ+ Friendly' },
  { id: 'pet', icon: PawIcon, label: 'Pet Friendly' },
  { id: 'accessible', icon: AccessIcon, label: 'Special Needs Accessible' },
];
const zar = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' });

function Index() {
  const [mode, setMode] = useState<'find' | 'list'>('find');
  const [query, setQuery] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [university, setUniversity] = useState('');
  const [maxRent, setMaxRent] = useState(12000);
  const [roomType, setRoomType] = useState('');
  const [nsfas, setNsfas] = useState(false);
  const [filters, setFilters] = useState<FilterKey[]>([]);
  const [results, setResults] = useState<Listing[]>([]);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);

  const picked = (selection: CampusSelection | null) => {
    if (!selection) { setUniversity(''); setProvince(''); setCity(''); return; }
    setUniversity(selection.institution);
    setProvince(selection.province);
    setCity(selection.city);
  };
  const toggleFilter = (id: FilterKey) => setFilters((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  async function onSearch(e: FormEvent) {
    e.preventDefault();
    if (mode === 'list') return;
    setSearching(true); setSearchError(''); setSearched(false);
    try {
      const rows = await searchListings({ query, province, city, institution: university, maxRent: maxRent < 12000 ? maxRent : undefined, roomType: (roomType || undefined) as never, nsfas, lgbtq: filters.includes('lgbtq'), pet: filters.includes('pet'), accessible: filters.includes('accessible') });
      setResults(rows); setSearched(true);
    } catch { setSearchError('Search is unavailable right now. Please try again.'); setResults([]); } finally { setSearching(false); }
  }

  return <SiteFrame><main id="main-content" className="w-full flex-1"><ResidenceHero><div className="mx-auto max-w-3xl text-center">
    <p className="mb-4 text-xs font-semibold text-brand-gold">STUDENT LIVING · SOUTH AFRICA</p>
    <h1 className="mb-4 text-4xl font-bold leading-tight sm:text-5xl">Your room near campus. Sorted.</h1>
    <p className="mb-3 text-base text-photo-foreground/85 sm:text-lg">Safe, affordable student rooms across South Africa, priced in rand.</p>
    <p className="mb-7 text-sm text-photo-foreground/70">Every student. Every campus. Every home.</p>
    <div role="group" aria-label="What would you like to do" className="mb-[18px] inline-flex border-b border-photo-line p-1">{([['find', 'Find a Room'], ['list', 'List Your Space']] as const).map(([value, label]) => <Button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} variant="ghost" className={`rounded-sm px-5 py-2 hover:bg-photo-glass hover:text-photo-foreground ${mode === value ? 'bg-photo-foreground text-photo-ink' : 'text-photo-foreground'}`}>{label}</Button>)}</div>
    {mode === 'find' ? <form onSubmit={onSearch} role="search" className="text-left">
      <CampusTypeahead initialInstitution={university} onSelect={picked} idPrefix="home"
        inputClassName="min-h-11 w-full rounded-sm border border-photo-line bg-brand-on-dark px-3 pr-9 text-foreground" />
      <div className="mt-4 grid gap-4 rounded-lg border border-photo-line bg-photo-glass p-4 sm:grid-cols-3">
        <label className="text-sm">Budget: <strong>{zar.format(maxRent)}</strong> / month
          <input type="range" min="1000" max="12000" step="500" value={maxRent} onChange={(e) => setMaxRent(Number(e.target.value))} className="mt-3 w-full accent-brand-gold" />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={nsfas} onCheckedChange={(v) => setNsfas(v === true)} /> NSFAS-accredited</label>
        <label className="text-sm">Room type
          <select value={roomType} onChange={(e) => setRoomType(e.target.value)} className="mt-1 min-h-11 w-full rounded-sm border border-photo-line bg-brand-on-dark px-3 text-foreground">
            <option value="">Any</option><option value="single">Single</option><option value="sharing">Shared</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2.5">{FILTERS.map((f) => <Button key={f.id} type="button" variant="ghost" aria-pressed={filters.includes(f.id)} onClick={() => toggleFilter(f.id)} className={`min-h-11 h-auto rounded-sm border border-photo-line px-4 py-2 text-sm hover:bg-photo-glass hover:text-photo-foreground ${filters.includes(f.id) ? 'bg-photo-foreground text-photo-ink' : 'bg-photo-glass text-photo-foreground'}`}><span aria-hidden="true"><f.icon /></span> {f.label}</Button>)}</div>
      <Button type="submit" disabled={searching} className="mt-4 h-auto rounded-sm bg-photo-action px-6 py-3 font-semibold text-photo-ink hover:bg-photo-action/90"><Search aria-hidden="true" />{searching ? 'Searching…' : 'Search'}</Button>
    </form> : <div className="text-left"><p className="mb-5 text-sm">List your room in 3 minutes.</p><ListingSubmitForm features={{ lgbtq: filters.includes('lgbtq'), pet: filters.includes('pet'), accessible: filters.includes('accessible') }} /></div>}
    {mode === 'find' && <><div role="status" className="mb-5 mt-6 min-h-6 text-sm">{searchError || (searched ? `${results.length} ${results.length === 1 ? 'residence' : 'residences'} found` : '')}</div>{results.length > 0 && <div className="mb-7 grid gap-3 text-left sm:grid-cols-2">{results.map((item) => <article key={item.id} className="rounded-lg border border-photo-line bg-photo-panel p-5 backdrop-blur-[14px]"><h2 className="text-lg font-semibold">{item.title}</h2><p className="text-sm">{item.location}, {item.province}</p><p className="mt-2 font-semibold">{zar.format(item.monthly_rent)} / month</p><p className="mt-2 text-sm">{item.description}</p><div className="mt-3 flex flex-wrap gap-2 text-xs">{nsfasLabel(item) && <span className="rounded border border-photo-line px-2 py-1">{nsfasLabel(item)}</span>}{campusTravelLabel(item) && <span className="rounded border border-photo-line px-2 py-1">{campusTravelLabel(item)}</span>}{item.institution && <span className="rounded border border-photo-line px-2 py-1">Near {item.institution}</span>}</div></article>)}</div>}</>}
  </div></ResidenceHero>
  <section className="border-b border-border bg-background"><div className="mx-auto grid max-w-7xl gap-5 px-5 py-5 text-sm sm:grid-cols-3 sm:px-8"><p className="flex items-center gap-3"><MapPin className="h-5 w-5 shrink-0 text-primary" />Across all nine provinces</p><p className="flex items-center gap-3"><Building2 className="h-5 w-5 shrink-0 text-primary" />Every listing checked before it goes live</p><p className="flex items-center gap-3"><Calculator className="h-5 w-5 shrink-0 text-primary" />Plan your rent in rand</p></div></section>
  <CampusesCovered />
  <section aria-labelledby="todo" className="mx-auto max-w-7xl px-5 py-12 sm:px-8"><p className="mb-3 text-xs font-semibold text-primary">YOUR NEXT CHAPTER</p><h2 id="todo" className="mb-8 text-3xl">Make room for student life.</h2><div className="grid gap-6 md:grid-cols-3">{([['/search', 'Find a room', 'Explore residences near your campus.'], ['/list', 'List your space', 'Submit a room or residence for review.'], ['/', 'Plan your budget', 'See fees and plan your budget.']] as const).map(([to, t, d], i) => <Link key={`${to}-${t}`} to={to} {...(to === '/' ? { hash: 'rent-calculator' } : {})} className="group border-t border-border py-6 hover:border-brand-gold"><span className="text-xs text-muted-foreground">0{i + 1}</span><h3 className="mt-3 flex items-center justify-between gap-2 text-xl">{t}<ArrowUpRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none" /></h3><p className="mt-2 text-sm text-muted-foreground">{d}</p></Link>)}</div></section>
  <section className="border-t border-border bg-secondary/40 px-5 py-12 sm:px-8"><RentCalculator /></section>
  </main></SiteFrame>;
}
