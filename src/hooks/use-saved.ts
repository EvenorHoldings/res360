import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { compareList, localSaved, onSavedChange, savesToSync, setCompareList, setLocalSaved, toggleCompare } from '@/lib/saved-store';

let remote: Set<string> | null = null;
let loading: Promise<void> | null = null;

/** Loads account saves once and merges any guest saves into the account. */
async function loadRemote() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { remote = null; return; }
  const { data } = await supabase.from('saved_listings').select('listing_id').eq('user_id', user.id);
  const ids = (data ?? []).map((r) => r.listing_id);
  const extra = savesToSync(localSaved(), ids);
  if (extra.length) {
    const { error } = await supabase.from('saved_listings').upsert(extra.map((listing_id) => ({ listing_id, user_id: user.id })), { onConflict: 'user_id,listing_id', ignoreDuplicates: true });
    if (!error) { ids.push(...extra); setLocalSaved([]); }
  }
  remote = new Set(ids);
}
function ensureRemote() { return (loading ??= loadRemote()); }
if (typeof window !== 'undefined') supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') { loading = null; remote = null; void ensureRemote().then(() => window.dispatchEvent(new Event('res360-saved-change'))); }
});

export function useSaved(id: string) {
  const [saved, setSaved] = useState(false);
  const refresh = useCallback(() => setSaved(remote ? remote.has(id) : localSaved().includes(id)), [id]);
  useEffect(() => { void ensureRemote().then(refresh); return onSavedChange(refresh); }, [refresh]);

  const toggle = useCallback(async (): Promise<string> => {
    await ensureRemote();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !remote) {
      const list = localSaved();
      setLocalSaved(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
      return list.includes(id) ? 'Removed from saved' : 'Saved on this device. Sign in to keep it on your account.';
    }
    const was = remote.has(id);
    const { error } = was
      ? await supabase.from('saved_listings').delete().eq('listing_id', id).eq('user_id', user.id)
      : await supabase.from('saved_listings').insert({ listing_id: id, user_id: user.id });
    if (error) return 'Could not update saved residences.';
    if (was) remote.delete(id); else remote.add(id);
    window.dispatchEvent(new Event('res360-saved-change'));
    return was ? 'Removed from saved' : 'Saved';
  }, [id]);
  return { saved, toggle };
}

export function useCompare() {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => { const r = () => setList(compareList()); r(); return onSavedChange(r); }, []);
  const toggle = useCallback((id: string) => {
    const res = toggleCompare(compareList(), id);
    if (!res.error) setCompareList(res.list);
    return res.error ?? '';
  }, []);
  return { list, toggle, clear: () => setCompareList([]) };
}
