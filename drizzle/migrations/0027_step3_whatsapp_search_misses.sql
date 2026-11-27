ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS whatsapp_public text;
ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_whatsapp_public_format;
ALTER TABLE public.listings ADD CONSTRAINT listings_whatsapp_public_format CHECK (whatsapp_public IS NULL OR whatsapp_public ~ '^27[0-9]{9}$');

CREATE TABLE IF NOT EXISTS public.search_misses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filters jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.search_misses TO authenticated;
GRANT ALL ON public.search_misses TO service_role;
ALTER TABLE public.search_misses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "MFA admins read search misses" ON public.search_misses;
CREATE POLICY "MFA admins read search misses" ON public.search_misses FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')) AND coalesce((select auth.jwt()->>'aal'),'') = 'aal2');
CREATE INDEX IF NOT EXISTS search_misses_created_idx ON public.search_misses(created_at DESC);

CREATE OR REPLACE FUNCTION public.record_search_miss(_filters jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE clean jsonb := '{}'::jsonb; k text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.feature_flags WHERE key='no_result_report' AND enabled) THEN RETURN; END IF;
  IF (SELECT count(*) FROM public.search_misses WHERE created_at > now() - interval '1 minute') > 60 THEN RETURN; END IF;
  FOREACH k IN ARRAY ARRAY['province','city','institutionType','institution','roomType'] LOOP
    IF jsonb_typeof(_filters->k) = 'string' AND length(_filters->>k) BETWEEN 1 AND 120 THEN clean := clean || jsonb_build_object(k, _filters->>k); END IF;
  END LOOP;
  FOREACH k IN ARRAY ARRAY['maxRent','maxDistance'] LOOP
    IF jsonb_typeof(_filters->k) = 'number' THEN clean := clean || jsonb_build_object(k, least(greatest((_filters->>k)::numeric,0),1000000)); END IF;
  END LOOP;
  FOREACH k IN ARRAY ARRAY['nsfas','lgbtq','pet','accessible'] LOOP
    IF _filters->k = 'true'::jsonb THEN clean := clean || jsonb_build_object(k, true); END IF;
  END LOOP;
  IF jsonb_typeof(_filters->'amenities') = 'array' THEN
    clean := clean || jsonb_build_object('amenities', (SELECT coalesce(jsonb_agg(v),'[]'::jsonb) FROM jsonb_array_elements_text(_filters->'amenities') v WHERE v IN ('power','wifi','security','furnished','utilities')));
  END IF;
  DELETE FROM public.search_misses WHERE created_at < now() - interval '180 days';
  INSERT INTO public.search_misses(filters) VALUES (clean);
END $$;
REVOKE ALL ON FUNCTION public.record_search_miss(jsonb) FROM public;
GRANT EXECUTE ON FUNCTION public.record_search_miss(jsonb) TO anon, authenticated;

INSERT INTO public.feature_flags(key, enabled) VALUES ('no_result_report', false)
ON CONFLICT (key) DO NOTHING;