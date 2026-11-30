import { Link } from '@tanstack/react-router';
import { MapPin, Heart, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { zar, type Listing } from '@/lib/listings';
import { campusTravelLabel, nsfasLabel, petFriendlyAllowed, PRICE_ON_REQUEST, sourceLine } from '@/lib/listing-facts';
import { AMENITY_FILTERS, matchesAmenities, whatsappShareUrl, type AmenityKey } from '@/lib/step3';
import { ListingCheckLabels } from '@/components/ListingCheckLabels';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { useFeatureFlags } from '@/hooks/use-feature-flag';

const CARD_AMENITIES: AmenityKey[] = ['power', 'wifi', 'furnished', 'meals'];

export function ListingCard({ listing }: { listing: Listing }) {
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState('');
  const flags = useFeatureFlags(['whatsapp_contact']);
  const travel = campusTravelLabel(listing);
  const shown = AMENITY_FILTERS.filter((a) => CARD_AMENITIES.includes(a.key) && matchesAmenities(listing.amenities, [a.key]));
  const shareUrl = `https://www.res360.org/listing/${listing.id}`;

  async function save() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setMessage('Sign in to save residences.'); return; }
    const { error } = saved
      ? await supabase.from('saved_listings').delete().eq('listing_id', listing.id).eq('user_id', user.id)
      : await supabase.from('saved_listings').insert({ listing_id: listing.id, user_id: user.id });
    if (error) setMessage('Could not update saved residences.');
    else { setSaved(!saved); setMessage(saved ? 'Removed from saved' : 'Saved'); }
  }

  return <article className="flex flex-col rounded-lg border border-photo-line bg-photo-panel p-5 text-left backdrop-blur-[14px]">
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
    <p className="mt-2 line-clamp-2 text-sm text-photo-foreground/90">{listing.description}</p>
    <div className="mt-3 flex flex-wrap gap-2 text-xs">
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
    {flags['whatsapp_contact'] && <p className="mt-2 text-xs"><a href={whatsappShareUrl(listing.title, shareUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline"><Share2 size={13} aria-hidden="true" /> Share on WhatsApp</a></p>}
    <p className="mt-2 text-xs" role="status">{message}</p>
  </article>;
}
