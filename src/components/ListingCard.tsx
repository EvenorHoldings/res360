import { Link } from '@tanstack/react-router';
import { ResidencePhoto } from '@/components/ResidencePhoto';
import { storedPhotoPath } from '@/lib/residence-photos';
import { MapPin, Heart, Share2, Scale, Link2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCompare, useSaved } from '@/hooks/use-saved';
import { zar, type Listing } from '@/lib/listings';
import { campusTravelLabel, nsfasLabel, petFriendlyAllowed, PRICE_ON_REQUEST, sourceLine } from '@/lib/listing-facts';
import { AMENITY_FILTERS, matchesAmenities, whatsappShareUrl, type AmenityKey } from '@/lib/step3';
import { ListingCheckLabels } from '@/components/ListingCheckLabels';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import { isNew, isPriceReduced, overBudget } from '@/lib/search-rules';

const shortDate = new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });

const CARD_AMENITIES: AmenityKey[] = ['power', 'wifi', 'furnished', 'meals'];

/** `budget` adds a within/over budget line; `distanceFilterOn` hides the "unknown" hint when that filter already guarantees a value. */
export function ListingCard({ listing, budget, distanceFilterOn = false }: { listing: Listing; budget?: number | null; distanceFilterOn?: boolean }) {
  const photos = (listing.image_urls ?? []).filter((u) => /^https:\/\//.test(u) || storedPhotoPath(u));
  const over = overBudget(listing, budget);
  const { saved, toggle } = useSaved(listing.id);
  const compare = useCompare();
  const comparing = compare.list.includes(listing.id);
  const [message, setMessage] = useState('');
  const flags = useFeatureFlags(['whatsapp_contact']);
  const travel = campusTravelLabel(listing);
  const shown = AMENITY_FILTERS.filter((a) => CARD_AMENITIES.includes(a.key) && matchesAmenities(listing.amenities, [a.key]));
  const shareUrl = `https://www.res360.org/listing/${listing.id}`;

  async function save() { setMessage(await toggle()); }
  function compareToggle() { setMessage(compare.toggle(listing.id) || (comparing ? 'Removed from compare' : 'Added to compare')); }
  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl); setMessage('Link copied'); } catch { setMessage(shareUrl); }
  }

  return <article className="flex flex-col overflow-hidden rounded-lg border border-photo-line bg-photo-panel text-left backdrop-blur-[14px]">
    {photos[0] && <Link to="/listing/$id" params={{ id: listing.id }} className="relative block aspect-[16/10] bg-muted">
      <ResidencePhoto src={photos[0]} alt={`Photo of ${listing.title}`} width={640} height={400} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      {photos.length > 1 && <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs text-white">1 / {photos.length} photos</span>}
    </Link>}
    <div className="flex flex-1 flex-col p-5">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h3 className="text-lg font-semibold"><Link to="/listing/$id" params={{ id: listing.id }} className="hover:underline">{listing.title}</Link></h3>
        <p className="mt-1 flex items-center gap-1 text-sm"><MapPin size={14} aria-hidden="true" /> {listing.location}, {listing.province}</p>
      </div>
      <Button size="icon" variant="ghost" aria-label={saved ? 'Remove saved residence' : 'Save residence'} aria-pressed={saved} onClick={save} className="text-photo-foreground"><Heart fill={saved ? 'currentColor' : 'none'} /></Button>
    </div>
    {listing.price_on_request
      ? <p className="mt-3 text-sm font-semibold">{PRICE_ON_REQUEST}{listing.source_url && <> · <a href={listing.source_url} target="_blank" rel="noopener noreferrer" className="underline">Provider page</a></>}</p>
      : <p className="mt-3 font-semibold tabular-nums">{zar.format(listing.monthly_rent)} <span className="text-sm font-normal">/ month</span></p>}
    {over != null && <p className={`mt-1 text-sm font-semibold ${over === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}`}>{over === 0 ? 'Within budget' : `${zar.format(over)} over budget`}</p>}
    <p className="mt-2 line-clamp-2 text-sm text-photo-foreground/90">{listing.description}</p>
    <div className="mt-3 flex flex-wrap gap-2 text-xs">
      {isNew(listing) && <span className="rounded bg-primary px-2 py-1 font-semibold text-primary-foreground">New</span>}
      {isPriceReduced(listing) && <span className="rounded border border-emerald-600 px-2 py-1 font-semibold text-emerald-700 dark:text-emerald-400">Price reduced</span>}
      {listing.available_from && <span className="rounded border border-photo-line px-2 py-1">Available from {shortDate.format(new Date(listing.available_from))}</span>}
      {!travel && !distanceFilterOn && <span className="rounded border border-dashed border-photo-line px-2 py-1 opacity-80">Distance unknown</span>}
      {listing.is_demo && <span className="rounded border border-brand-gold px-2 py-1 font-semibold text-brand-gold">Demo</span>}
      {nsfasLabel(listing) && <span className="rounded border border-photo-line px-2 py-1">{nsfasLabel(listing)}</span>}
      {travel && <span className="rounded border border-photo-line px-2 py-1">{travel}</span>}
      {shown.map((a) => <span key={a.key} className="rounded border border-photo-line px-2 py-1">{a.label}</span>)}
      {listing.institution && <span className="rounded border border-photo-line px-2 py-1">{listing.institution}</span>}
      {petFriendlyAllowed(listing) && <span className="rounded border border-photo-line px-2 py-1">Pet friendly</span>}
      {listing.accessible && <span className="rounded border border-photo-line px-2 py-1">Accessible</span>}
    </div>
    <div className="mt-2"><VerifiedBadge listing={listing} /></div>
    <ListingCheckLabels listing={listing} />
    <p className="mt-3 text-xs text-photo-foreground/80">{sourceLine(listing)}</p>
    <p className="mt-1 text-xs"><Link to="/listing/$id" params={{ id: listing.id }} className="underline">Assurance details · Evidence and dates</Link></p>
    <div className="mt-3 flex flex-wrap gap-3 text-xs">
      <button type="button" aria-pressed={comparing} onClick={compareToggle} className="inline-flex items-center gap-1 underline"><Scale size={13} aria-hidden="true" /> {comparing ? 'In compare' : 'Compare'}</button>
      <button type="button" onClick={copyLink} className="inline-flex items-center gap-1 underline"><Link2 size={13} aria-hidden="true" /> Copy link</button>
    </div>
    {flags['whatsapp_contact'] && <p className="mt-2 text-xs"><a href={whatsappShareUrl(listing.title, shareUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline"><Share2 size={13} aria-hidden="true" /> Share on WhatsApp</a></p>}
    <p className="mt-2 text-xs" role="status">{message}</p>
    </div>
  </article>;
}
