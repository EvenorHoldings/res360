import { useEffect, useState } from 'react';
import { ResidencePhotoUpload } from '@/components/ResidencePhotoUpload';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { listingCompleteness, PRESET_QUESTIONS, verifiedReady } from '@/lib/landlord';
import type { Listing } from '@/lib/listings';

type Enquiry = { id: string; kind: string; message: string; preset_questions: string[]; viewing_type: string | null; preferred_dates: string[]; status: string; host_reply: string | null; created_at: string };
const field = 'min-h-11 w-full rounded-md bg-photo-foreground px-3 text-photo-ink';

/** Host-only panel on their own listing: completeness, quick price/availability edits and the enquiry inbox. */
export function OwnerTools({ listing, onDone }: { listing: Listing; onDone: (l: Listing) => void }) {
  const [mine, setMine] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [note, setNote] = useState('');
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => setMine(!!data.user && data.user.id === listing.owner_id)); }, [listing.owner_id]);
  const loadEnquiries = () => void supabase.from('enquiries').select('id, kind, message, preset_questions, viewing_type, preferred_dates, status, host_reply, created_at')
    .eq('listing_id', listing.id).order('created_at', { ascending: false }).limit(50).then(({ data }) => setEnquiries((data ?? []) as Enquiry[]));
  useEffect(() => { if (mine) loadEnquiries(); }, [mine, listing.id]);
  if (!mine || listing.is_demo) return null;

  const c = listingCompleteness({ ...listing, photos: (listing.image_urls ?? []).length });
  const ready = verifiedReady(c.complete, listing.approval_status);

  async function saveQuick(fd: FormData) {
    const rent = Number(fd.get('monthly_rent')); const from = String(fd.get('available_from') ?? '');
    const video = String(fd.get('video_url') ?? '').trim();
    if (!(rent > 0)) { setNote('Enter a monthly rent above R0.'); return; }
    if (video && !/^https:\/\//.test(video)) { setNote('Video link must start with https://'); return; }
    const { data, error } = await supabase.from('listings').update({ monthly_rent: rent, available_from: from || null, video_url: video || null }).eq('id', listing.id).select('*').maybeSingle();
    if (error || !data) { setNote('Could not save changes.'); return; }
    onDone(data as Listing); setNote('Saved. Material changes may send the listing back for a quick check.');
  }
  async function reply(id: string, text: string) {
    const { error } = await supabase.rpc('respond_enquiry', { _enquiry: id, _reply: text });
    setNote(error ? 'Could not send reply.' : 'Reply saved'); if (!error) loadEnquiries();
  }

  return <section className="mt-4 space-y-4 rounded-lg border border-photo-line p-4 text-sm" aria-labelledby="owner-tools">
    <h2 id="owner-tools" className="text-lg font-semibold">Your listing</h2>
    <ResidencePhotoUpload listing={listing} onDone={onDone} />
    <div>
      <p className="font-medium">Listing completeness: {c.percent}% {ready && <span className="ml-2 rounded bg-primary px-2 py-0.5 text-xs text-primary-foreground">Verified-ready</span>}</p>
      <div className="mt-1 h-2 rounded bg-photo-line" role="progressbar" aria-valuenow={c.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Listing completeness"><div className="h-2 rounded bg-brand-gold" style={{ width: `${c.percent}%` }} /></div>
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">{c.checks.map((k) => <li key={k.key}>{k.done ? '✓' : '○'} {k.label}</li>)}<li>{c.hasVideo ? '✓' : '○'} Video link (optional)</li></ul>
      {!ready && c.complete && <p className="mt-1 text-xs">Complete. It becomes Verified-ready once it passes Res360 review.</p>}
    </div>
    <form className="grid gap-2 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); void saveQuick(new FormData(e.currentTarget)); }}>
      <label>Monthly rent (R)<input name="monthly_rent" type="number" min="1" step="1" defaultValue={listing.monthly_rent} className={field} /></label>
      <label>Available from<input name="available_from" type="date" defaultValue={listing.available_from ?? ''} className={field} /></label>
      <label>Video link<input name="video_url" type="url" placeholder="https://" defaultValue={listing.video_url ?? ''} className={field} /></label>
      <Button type="submit" variant="outline" className="sm:col-span-3 sm:w-fit">Update price and availability</Button>
    </form>
    <div>
      <h3 className="font-semibold">Enquiries ({enquiries.length})</h3>
      {enquiries.length === 0 ? <p className="mt-1">No enquiries yet.</p> : <ul className="mt-2 space-y-3">{enquiries.map((q) => <li key={q.id} className="rounded border border-photo-line p-3">
        <p className="font-medium">{q.kind === 'viewing' ? `Viewing request · ${q.viewing_type === 'video' ? 'Video call' : 'In person'}` : 'Question'} · {new Date(q.created_at).toLocaleDateString('en-ZA')}</p>
        {q.preset_questions.length > 0 && <p>{PRESET_QUESTIONS.filter((p) => q.preset_questions.includes(p.key)).map((p) => p.label).join(' · ')}</p>}
        {q.preferred_dates.length > 0 && <p>Dates: {q.preferred_dates.join(', ')}</p>}
        <p className="mt-1 whitespace-pre-wrap">{q.message}</p>
        {q.host_reply ? <p className="mt-2 text-xs">Your reply: {q.host_reply}</p>
          : <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('reply') ?? ''); void reply(q.id, t); }}>
              <input name="reply" required maxLength={1000} aria-label="Reply" placeholder="Write a reply" className={field} /><Button type="submit" size="sm">Reply</Button></form>}
      </li>)}</ul>}
    </div>
    <p role="status">{note}</p>
  </section>;
}
