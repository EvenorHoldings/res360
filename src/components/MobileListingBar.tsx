import { useEffect, useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import { whatsappContactUrl } from '@/lib/step3';
import { PRICE_ON_REQUEST } from '@/lib/listing-facts';
import { zar, type Listing } from '@/lib/listings';

/** Phone-sized action bar: contact the host on WhatsApp and save the residence. */
export function MobileListingBar({ listing }: { listing: Listing }) {
  const flags = useFeatureFlags(['mobile_sticky_bar']);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState('');
  const contact = whatsappContactUrl(listing.whatsapp_public, listing.title, `https://www.res360.org/listing/${listing.id}`);

  useEffect(() => {
    let live = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!live || !data.user) return;
      void supabase.from('saved_listings').select('listing_id').eq('listing_id', listing.id).eq('user_id', data.user.id).maybeSingle().then(({ data: row }) => { if (live) setSaved(!!row); });
    });
    return () => { live = false; };
  }, [listing.id]);

  async function save() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setNote('Sign in to save this residence.'); return; }
    const { error } = saved
      ? await supabase.from('saved_listings').delete().eq('listing_id', listing.id).eq('user_id', user.id)
      : await supabase.from('saved_listings').insert({ listing_id: listing.id, user_id: user.id });
    if (error) { setNote('Could not update saved residences.'); return; }
    setSaved(!saved);
    setNote(saved ? 'Removed from saved' : 'Saved');
  }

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
