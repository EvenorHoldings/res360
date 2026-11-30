ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS lease_months smallint[];
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS previous_monthly_rent numeric;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS price_reduced_at timestamptz;

CREATE OR REPLACE FUNCTION public.track_rent_reduction() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.monthly_rent < OLD.monthly_rent THEN
    NEW.previous_monthly_rent := OLD.monthly_rent;
    NEW.price_reduced_at := now();
  ELSIF NEW.monthly_rent > OLD.monthly_rent THEN
    NEW.previous_monthly_rent := NULL;
    NEW.price_reduced_at := NULL;
  ELSE
    NEW.previous_monthly_rent := OLD.previous_monthly_rent;
    NEW.price_reduced_at := OLD.price_reduced_at;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS zz_track_rent_reduction ON public.listings;
CREATE TRIGGER zz_track_rent_reduction BEFORE UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.track_rent_reduction();

CREATE TABLE public.budget_profiles (
  user_id uuid PRIMARY KEY,
  monthly_budget_zar integer CHECK (monthly_budget_zar IS NULL OR monthly_budget_zar BETWEEN 0 AND 200000),
  allowance_zar integer CHECK (allowance_zar IS NULL OR allowance_zar BETWEEN 0 AND 200000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_profiles TO authenticated;
GRANT ALL ON public.budget_profiles TO service_role;
ALTER TABLE public.budget_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own budget read" ON public.budget_profiles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own budget insert" ON public.budget_profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own budget update" ON public.budget_profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own budget delete" ON public.budget_profiles FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);