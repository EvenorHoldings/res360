import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type Budget = { monthly_budget_zar: number | null; allowance_zar: number | null };

/** The signed-in student's saved budget (null when signed out or not saved). Guests can't save a budget. */
export function useBudget() {
  const [budget, setBudget] = useState<Budget | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let live = true;
    void supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!live) return;
      setUserId(user?.id ?? null);
      if (user) {
        const { data } = await supabase.from('budget_profiles').select('monthly_budget_zar, allowance_zar').eq('user_id', user.id).maybeSingle();
        if (live) setBudget(data ?? null);
      }
      if (live) setLoaded(true);
    });
    return () => { live = false; };
  }, []);
  const save = useCallback(async (next: Budget) => {
    if (!userId) return 'Sign in to save your budget.';
    const { error } = await supabase.from('budget_profiles').upsert({ user_id: userId, ...next, updated_at: new Date().toISOString() });
    if (error) return 'Could not save your budget.';
    setBudget(next); return '';
  }, [userId]);
  return { budget, signedIn: !!userId, loaded, save };
}
