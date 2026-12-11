import { useState } from 'react';
import { ResidencePhoto } from '@/components/ResidencePhoto';
import { useQuery } from '@tanstack/react-query';
import { Save, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { LISTING_CHECKS, LISTING_STATUSES, listingStatusLabel } from '@/lib/listing-review';

const input = 'mt-1 w-full rounded-md border border-photo-line bg-background p-3 text-foreground';
type Runner = { busy: boolean; run: (work: () => Promise<unknown>) => Promise<void> };
const date = (v: string | null) => v ? new Date(v).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' }) : 'Not recorded';
export function ListingReview({ listing, busy, run }: { listing: Tables<'listings'> } & Runner) {
  const [status, setStatus] = useState(listing.approval_status);
  const history = useQuery({ queryKey: ['listing-review-history', listing.id], queryFn: async () => {
    const { data, error } = await supabase.from('audit_log').select('id,actor_id,action,after_data,created_at').eq('resource_type','listings').eq('resource_id',listing.id).in('action',['listing_status_review','listing_check_review','listing_workflow_change']).order('created_at',{ascending:false}).limit(50);
    if (error) throw error;
    return data;
  } });
  return <section className="mb-8 border-b border-photo-line pb-6">
    <h3 className="text-xl font-bold">Listing approval</h3>
    <p className="mt-2 text-sm">{listingStatusLabel(listing.approval_status)} · {listing.room_type ?? 'Room type not supplied'} · {listing.beds} rooms · Deposit {listing.deposit_zar ?? 'not supplied'}</p>
    <p className="mt-2 whitespace-pre-wrap text-sm">{listing.description}</p>
    {listing.image_urls.length > 0 ? <div className="my-4 grid grid-cols-2 gap-3">{listing.image_urls.map((src,i) => <ResidencePhoto key={`${src}:${i}`} src={src} alt={`${listing.title} property photo ${i+1}`} width={600} height={400} loading="lazy" className="aspect-[3/2] w-full rounded-md object-cover"/>)}</div> : <p className="my-3 text-sm">No property photographs supplied.</p>}
    <form className="mt-4 space-y-3" onSubmit={e => {
      e.preventDefault(); const f = new FormData(e.currentTarget);
      void run(async () => { const {error} = await supabase.rpc('admin_review_listing',{_listing:listing.id,_status:status,_reason:String(f.get('reason'))}); if(error) throw error; });
    }}>
      <label className="block text-sm">Listing status<select aria-label="Listing status" value={status} onChange={e=>setStatus(e.target.value)} className={input}>{LISTING_STATUSES.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
      <label className="block text-sm">Decision or requested information<textarea name="reason" required minLength={10} maxLength={2000} className={input}/></label>
      <p className="text-xs">This reason is shared with the provider. Do not include private documents or student information.</p>
      <Button disabled={busy} type="submit"><Save/>Record status decision</Button>
    </form>
    <h3 className="mt-6 text-lg font-bold">Recorded checks</h3>
    <ul className="my-3 space-y-1 text-sm">{LISTING_CHECKS.map(c=><li key={c.value}>{c.label}: {listing[c.field] ? date(listing[c.field]) : 'Not recorded'}</li>)}</ul>
    <form className="space-y-3" onSubmit={e=>{
      e.preventDefault(); const f = new FormData(e.currentTarget);
      void run(async()=>{const {error}=await supabase.rpc('admin_record_listing_check',{_listing:listing.id,_check:String(f.get('check')),_completed:f.get('completed')==='yes',_reason:String(f.get('evidence'))});if(error)throw error;});
    }}>
      <label className="block text-sm">Check<select name="check" className={input}>{LISTING_CHECKS.map(c=><option value={c.value} key={c.value}>{c.label}</option>)}</select></label>
      <label className="block text-sm">Outcome<select name="completed" className={input}><option value="yes">Check completed</option><option value="no">Withdraw recorded check</option></select></label>
      <label className="block text-sm">Private evidence reference and review notes<textarea name="evidence" required minLength={10} maxLength={2000} className={input}/></label>
      <p className="text-xs">Record only checks actually completed. Notes stay private; labels show the recorded date. This does not grant accreditation or guarantee safety.</p>
      <Button disabled={busy} type="submit"><ShieldCheck/>Record check outcome</Button>
    </form>
    <h3 className="mt-6 text-lg font-bold">Administrative action log</h3>
    {history.isPending?<p>Loading decisions…</p>:history.error?<p role="alert">Could not load the private action log.</p>:history.data?.length===0?<p>No decisions recorded yet.</p>:<ol className="mt-3 divide-y divide-photo-line">{history.data?.map(a=>{
      const values=a.after_data && typeof a.after_data==='object' && !Array.isArray(a.after_data)?a.after_data:{};
      return <li key={a.id} className="py-3 text-sm"><strong>{a.action.replaceAll('_',' ')} · {date(a.created_at)}</strong><p>Recorded by {a.actor_id ?? 'automatic workflow'}</p>{typeof values['status']==='string'&&<p>{listingStatusLabel(values['status'])}</p>}{typeof values['check']==='string'&&<p>{values['check']} · {values['completed']===true?'completed':'withdrawn'}</p>}{typeof values['reason']==='string'&&<p className="whitespace-pre-wrap">{values['reason']}</p>}</li>;
    })}</ol>}
  </section>;
}

export function ListingFeedback({ listing, busy, run }: { listing: Tables<'listings'> } & Runner) {
  const feedback=useQuery({queryKey:['listing-review-feedback',listing.id],queryFn:async()=>{const {data,error}=await supabase.rpc('listing_review_feedback',{_listing:listing.id});if(error)throw error;return data;}});
  return <section className="mb-5 border-b border-photo-line pb-5"><h3 className="font-bold">{listingStatusLabel(listing.approval_status)}</h3>{feedback.error?<p role="alert">Could not load the review feedback.</p>:feedback.data?.map(f=><p key={f.recorded_at} className="mt-2 whitespace-pre-wrap text-sm">{f.reason} · {date(f.recorded_at)}</p>)}{['draft','information_required','rejected'].includes(listing.approval_status)&&<Button className="mt-3" disabled={busy} onClick={()=>run(async()=>{const {error}=await supabase.rpc('submit_listing_for_review',{_listing:listing.id});if(error)throw error;})}>Submit for review</Button>}</section>;
}