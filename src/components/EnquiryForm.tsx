import { Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { enquirySchema, PRESET_QUESTIONS, responseBadge } from '@/lib/landlord';
import { whatsappContactUrl } from '@/lib/step3';
import type { Listing } from '@/lib/listings';

const field = 'mt-1 min-h-11 w-full rounded-md bg-photo-foreground px-3 text-photo-ink';

/** "Request a viewing" / "Ask a question" on the listing page; goes to the host's enquiry inbox. */
export function EnquiryForm({ listing }: { listing: Listing }) {
  const [kind, setKind] = useState<'viewing' | 'question'>('viewing');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  const [badge, setBadge] = useState<string | null>(null);
  useEffect(() => { void supabase.rpc('listing_response_hours', { _listing: listing.id }).then(({ data }) => setBadge(responseBadge(data))); }, [listing.id]);
  const [mine, setMine] = useState<{ id: string; message: string; host_reply: string | null; created_at: string }[]>([]);
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => {
    if (!data.user || data.user.id === listing.owner_id) return;
    void supabase.from('enquiries').select('id, message, host_reply, created_at').eq('listing_id', listing.id).eq('student_id', data.user.id).order('created_at', { ascending: false }).limit(10).then(({ data: rows }) => setMine(rows ?? []));
  }); }, [listing.id, listing.owner_id, sent]);
  const wa = whatsappContactUrl(listing.whatsapp_public, listing.title, `https://www.res360.org/listing/${listing.id}`);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; const fd = new FormData(form);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setMsg('Please sign in to contact the host.'); return; }
    const parsed = enquirySchema.safeParse({
      kind, message: String(fd.get('message') ?? ''),
      preset_questions: fd.getAll('preset'), viewing_type: kind === 'viewing' ? (fd.get('viewing_type') || null) : null,
      preferred_dates: kind === 'viewing' ? fd.getAll('date').map(String).filter(Boolean) : [],
    });
    if (!parsed.success) { setMsg(parsed.error.issues[0]?.message ?? 'Check your details.'); return; }
    const d = parsed.data;
    const { error } = await supabase.from('enquiries').insert({
      listing_id: listing.id, student_id: user.id, kind: d.kind, message: d.message || PRESET_QUESTIONS.filter((q) => d.preset_questions.includes(q.key)).map((q) => q.label).join(' '),
      preset_questions: d.preset_questions, viewing_type: d.viewing_type, preferred_dates: d.preferred_dates, preferred_move_in: d.preferred_dates[0] ?? null,
    });
    if (error) { setMsg('Could not send. Please try again.'); return; }
    setSent(true); setMsg(d.kind === 'viewing' ? 'Viewing request sent to the host.' : 'Question sent to the host.'); form.reset();
  }

  return <form onSubmit={submit} className="mt-6 space-y-3 border-t border-photo-line pt-5">
    <div role="group" aria-label="Enquiry type" className="flex gap-2">
      {(['viewing', 'question'] as const).map((k) => <Button key={k} type="button" size="sm" variant={kind === k ? 'default' : 'outline'} aria-pressed={kind === k} onClick={() => setKind(k)} className="rounded-full">
        {k === 'viewing' ? 'Request a viewing' : 'Ask a question'}</Button>)}
    </div>
    {badge && <p className="text-xs font-semibold">{badge}</p>}
    <fieldset className="space-y-1 text-sm"><legend className="font-medium">Quick questions</legend>
      {PRESET_QUESTIONS.map((q) => <label key={q.key} className="flex items-center gap-2"><input type="checkbox" name="preset" value={q.key} /> {q.label}</label>)}
    </fieldset>
    {kind === 'viewing' && <>
      <fieldset className="flex flex-wrap gap-4 text-sm"><legend className="font-medium">Viewing type</legend>
        <label className="flex items-center gap-2"><input type="radio" name="viewing_type" value="in_person" defaultChecked /> In person</label>
        <label className="flex items-center gap-2"><input type="radio" name="viewing_type" value="video" /> Video call</label>
      </fieldset>
      <fieldset className="grid gap-2 text-sm sm:grid-cols-3"><legend className="font-medium">Preferred dates (up to 3)</legend>
        {[1, 2, 3].map((n) => <label key={n} className="block">Option {n}<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} className={field} /></label>)}
      </fieldset>
    </>}
    <label className="block text-sm">Message {kind === 'question' ? '' : '(optional)'}<textarea name="message" maxLength={1000} className="mt-1 min-h-24 w-full rounded-md bg-photo-foreground p-3 text-photo-ink" /></label>
    <Button type="submit" className="rounded-full bg-photo-action text-photo-ink hover:bg-photo-action/90">Send to host</Button>
    <p role="status" className="text-sm">{msg} {msg.startsWith('Please sign in') && <Link to="/login" className="underline">Sign in</Link>}</p>
    {sent && wa && <p className="text-sm"><a href={wa} target="_blank" rel="noopener noreferrer" className="underline">Also message the host on WhatsApp</a></p>}
    {mine.length > 0 && <div className="space-y-2 text-sm"><h3 className="font-semibold">Your enquiries</h3>{mine.map((m) => <div key={m.id} className="rounded border border-photo-line p-2">
      <p>{new Date(m.created_at).toLocaleDateString('en-ZA')}: {m.message}</p><p className="mt-1 text-xs">{m.host_reply ? `Host reply: ${m.host_reply}` : 'Waiting for the host to reply.'}</p></div>)}</div>}
    <p className="text-xs">Your message and account name are shared with this provider so they can reply. See our <Link to="/privacy" className="underline">Privacy Policy</Link>. Never pay before viewing and verifying the provider.</p>
  </form>;
}
