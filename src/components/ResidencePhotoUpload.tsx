import { useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { ResidencePhoto } from '@/components/ResidencePhoto';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import { supabase } from '@/integrations/supabase/client';
import { MAX_PHOTOS, PHOTO_BUCKET, photoSelectionError, prepareResidencePhoto, storedPhotoPath } from '@/lib/residence-photos';
import type { Listing } from '@/lib/listings';

export function ResidencePhotoUpload({ listing, onDone }: { listing: Listing; onDone: (l: Listing) => void }) {
  const flags = useFeatureFlags(['residence_photo_uploads']);
  const [busy, setBusy] = useState(false); const [note, setNote] = useState('');
  if (!flags['residence_photo_uploads']) return <p className="text-xs">Residence photo uploads are awaiting activation. Safety-document uploads remain blocked.</p>;
  async function reload() {
    const { data, error } = await supabase.from('listings').select('*').eq('id', listing.id).single();
    if (error) throw new Error('Photos saved, but the page could not refresh. Reload the page.');
    onDone(data);
  }
  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []); e.target.value = '';
    const validation = photoSelectionError(files, listing.image_urls.length); if (validation) { setNote(validation); return; }
    setBusy(true); setNote('Preparing photos…'); let saved = 0;
    try {
      const { data: { user } } = await supabase.auth.getUser(); if (!user || user.id !== listing.owner_id) throw new Error('Sign in as this residence’s owner.');
      for (const file of files) {
        const blob = await prepareResidencePhoto(file); const path = `${user.id}/${listing.id}/${crypto.randomUUID()}.webp`;
        const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/webp', upsert: false });
        if (error) throw new Error('Could not upload a photo. Please try again.');
        const attached = await supabase.rpc('change_residence_photo', { _listing: listing.id, _path: path, _remove: false });
        if (attached.error) { await supabase.storage.from(PHOTO_BUCKET).remove([path]); throw new Error('Could not attach the photo. Check the photo limit and try again.'); }
        saved++; setNote(`${saved} of ${files.length} photos saved…`);
      }
      await reload(); setNote(`${saved} photos saved. Your residence still needs review before publication.`);
    } catch (error) { if (saved) await reload().catch(() => {}); setNote(`${saved ? `${saved} photos were saved. ` : ''}${error instanceof Error ? error.message : 'Could not save photos.'}`); }
    finally { setBusy(false); }
  }
  async function remove(value: string) {
    const path = storedPhotoPath(value); if (!path) return;
    setBusy(true); setNote('Removing photo…');
    try {
      const { error } = await supabase.rpc('change_residence_photo', { _listing: listing.id, _path: path, _remove: true });
      if (error) throw new Error('Could not remove the photo.');
      const deleted = await supabase.storage.from(PHOTO_BUCKET).remove([path]); await reload();
      setNote(deleted.error ? 'Photo removed from the listing; stored-file cleanup failed.' : 'Photo removed.');
    } catch (error) { setNote(error instanceof Error ? error.message : 'Could not remove photo.'); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3" aria-label="Residence photos">
    <h3 className="font-semibold">Residence photos ({listing.image_urls.length}/{MAX_PHOTOS})</h3>
    <p className="text-xs">JPEG, PNG or WebP, up to 10 MB each. Photos are resized and saved without original metadata. Add at least 5 for a complete listing. Changes to approved photos return the residence to review.</p>
    <label className="block">Add residence photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || listing.image_urls.length >= MAX_PHOTOS} onChange={e => void upload(e)} className="mt-1 block w-full" /></label>
    <div className="grid grid-cols-2 gap-2">{listing.image_urls.map((src, i) => <div key={src}>
      <ResidencePhoto src={src} alt={`Residence photo ${i + 1}`} width={320} height={200} loading="lazy" className="aspect-[8/5] w-full rounded object-cover" />
      {storedPhotoPath(src) && <Button type="button" variant="outline" size="sm" disabled={busy} aria-label={`Remove photo ${i + 1}`} onClick={() => void remove(src)}>Remove photo</Button>}
    </div>)}</div>
    <p role="status">{note}</p><p className="text-xs">Upload accommodation photos only, not identity or safety documents. Safety-document uploads remain blocked.</p>
  </section>;
}