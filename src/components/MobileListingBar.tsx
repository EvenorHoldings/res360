import { useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSaved } from '@/hooks/use-saved';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import { whatsappContactUrl } from '@/lib/step3';
import { PRICE_ON_REQUEST } from '@/lib/listing-facts';
import { zar, type Listing } from '@/lib/listings';

/** Phone-sized action bar: contact the host on WhatsApp and save the residence. */
export function MobileListingBar({ listing }: { listing: Listing }) {
  const flags = useFeatureFlags(['mobile_sticky_bar']);
  const { saved, toggle } = useSaved(listing.id);
  const [note, setNote] = useState('');
  const contact = whatsappContactUrl(listing.whatsapp_public, listing.title, `https://www.res360.org/listing/${listing.id}`);

  async function save() { setNote(await toggle()); }

  if (!flags['mobile_sticky_bar']) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-photo-line bg-photo-panel/95 px-4 py-3 backdrop-blur-[14px] lg:hidden">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">
          {listing.price_on_request ? PRICE_ON_REQUEST : `${zar.format(listing.monthly_rent)} / month`}
        </p>
        {contact && <Button asChild size="sm" className="min-h-11 rounded-sm bg-photo-action text-photo-ink hover:bg-photo-action/90">
          <a href={contact} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> WhatsApp</a>
        </Button>}
        <Button size="sm" variant="outline" aria-pressed={saved} onClick={save} className="min-h-11 rounded-sm">
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /> {saved ? 'Saved' : 'Save'}
        </Button>
      </div>
      <p className="mt-1 min-h-4 text-xs" role="status">{note}</p>
    </div>
  );
}
