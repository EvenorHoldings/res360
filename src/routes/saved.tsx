import { createFileRoute, Link } from '@tanstack/react-router';
import { useCallback, useEffect, useState } from 'react';
import { PageBody } from '@/components/SiteFrame';
import { ListingCard } from '@/components/ListingCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import type { Listing } from '@/lib/listings';
import { localSaved, onSavedChange } from '@/lib/saved-store';
import { whatsappShareUrl } from '@/lib/step3';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/saved')({
  head: () => pageHead('Saved residences | Res360', 'Residences you have saved on Res360.', '/saved'),
  component: SavedPage,
});

type Collection = { id: string; name: string; items: string[] };
const origin = () => (typeof window === 'undefined' ? 'https://www.res360.org' : window.location.origin);

function SavedPage() {
  const [rows, setRows] = useState<Listing[] | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [newName, setNewName] = useState('');
  const [note, setNote] = useState('');
  const [links, setLinks] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    let ids: string[];
    if (user) {
      const { data } = await supabase.from('saved_listings').select('listing_id').eq('user_id', user.id);
      ids = (data ?? []).map((r) => r.listing_id);
      const { data: cols } = await supabase.from('collections').select('id, name, collection_items(listing_id)').order('created_at');
      setCollections((cols ?? []).map((c) => ({ id: c.id, name: c.name, items: c.collection_items.map((i) => i.listing_id) })));
    } else ids = localSaved();
    const { data: ls } = ids.length ? await supabase.from('listings').select('*').in('id', ids) : { data: [] };
    setRows((ls ?? []) as Listing[]);
  }, []);
  useEffect(() => { void load(); return onSavedChange(() => void load()); }, [load]);

  async function addCollection() {
    if (!userId || !newName.trim()) return;
    const { error } = await supabase.from('collections').insert({ name: newName.trim().slice(0, 60), user_id: userId });
    setNote(error ? 'Could not create the list.' : 'List created'); setNewName(''); void load();
  }
  async function removeCollection(id: string) { await supabase.from('collections').delete().eq('id', id); void load(); }
  async function setInCollection(cid: string, lid: string, on: boolean) {
    const { error } = on ? await supabase.from('collection_items').insert({ collection_id: cid, listing_id: lid })
      : await supabase.from('collection_items').delete().eq('collection_id', cid).eq('listing_id', lid);
    if (error) setNote('Could not update the list.'); void load();
  }
  async function share(cid: string) {
    const { data, error } = await supabase.rpc('create_share_link', { _collection: cid, _listing: null as unknown as string });
    if (error || !data) { setNote('Could not create a share link.'); return; }
    const url = `${origin()}/shared/${data}`;
    setLinks((m) => ({ ...m, [cid]: url }));
    try { await navigator.clipboard.writeText(url); setNote('Share link copied'); } catch { setNote('Share link ready'); }
  }
  async function stopSharing(cid: string) {
    await supabase.from('share_links').update({ revoked_at: new Date().toISOString() }).eq('collection_id', cid).is('revoked_at', null);
    setLinks((m) => { const n = { ...m }; delete n[cid]; return n; }); setNote('Sharing switched off');
  }

  return <PageBody title="Saved residences">
    {!userId && <p className="text-sm">Saved on this device. <Link to="/login" className="underline">Sign in</Link> to keep them on your account, sort them into lists and share them.</p>}
    {rows === null ? <p>Loading…</p>
      : rows.length === 0 ? <p>Nothing saved yet. <Link to="/search" className="underline">Find a room</Link>.</p>
      : <div className="grid max-w-none gap-4 sm:grid-cols-2">{rows.map((l) => <div key={l.id}>
          <ListingCard listing={l} />
          {userId && collections.length > 0 && <fieldset className="mt-2 flex flex-wrap gap-3 text-sm"><legend className="sr-only">Lists for {l.title}</legend>
            {collections.map((c) => <label key={c.id} className="flex items-center gap-1">
              <input type="checkbox" checked={c.items.includes(l.id)} onChange={(e) => void setInCollection(c.id, l.id, e.target.checked)} /> {c.name}</label>)}
          </fieldset>}
        </div>)}</div>}

    {userId && <section className="mt-10 space-y-4" aria-labelledby="lists-h">
      <h2 id="lists-h" className="text-2xl font-semibold">My lists</h2>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void addCollection(); }}>
        <Input aria-label="New list name" placeholder="e.g. Shortlist for parents" value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)} />
        <Button type="submit">Create list</Button>
      </form>
      {collections.map((c) => <div key={c.id} className="rounded-lg border border-border p-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <p className="truncate font-semibold">{c.name} <span className="font-normal text-muted-foreground">· {c.items.length} saved</span></p>
          <button type="button" className="text-sm underline" onClick={() => void removeCollection(c.id)}>Delete</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          <button type="button" className="underline" onClick={() => void share(c.id)}>Copy share link</button>
          {links[c.id] && <><a className="underline" href={whatsappShareUrl(c.name, links[c.id]!)} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
            <button type="button" className="underline" onClick={() => void stopSharing(c.id)}>Stop sharing</button></>}
          {c.items.length > 0 && <Link to="/compare" search={{ ids: c.items.slice(0, 3).join(',') }} className="underline">Compare first 3</Link>}
        </div>
      </div>)}
    </section>}
    <p className="text-sm" role="status">{note}</p>
  </PageBody>;
}
