ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS video_url text CHECK (video_url IS NULL OR (video_url ~ '^https://' AND char_length(video_url) <= 500));

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'viewing' CHECK (kind IN ('viewing','question')),
  ADD COLUMN IF NOT EXISTS preset_questions text[] NOT NULL DEFAULT '{}' CHECK (preset_questions <@ ARRAY['still_available','deposit_refundable','wifi_uncapped']::text[]),
  ADD COLUMN IF NOT EXISTS viewing_type text CHECK (viewing_type IS NULL OR viewing_type IN ('in_person','video')),
  ADD COLUMN IF NOT EXISTS preferred_dates date[] NOT NULL DEFAULT '{}' CHECK (cardinality(preferred_dates) <= 3),
  ADD COLUMN IF NOT EXISTS host_reply text CHECK (host_reply IS NULL OR char_length(host_reply) <= 1000),
  ADD COLUMN IF NOT EXISTS responded_at timestamptz;
CREATE INDEX IF NOT EXISTS enquiries_listing_idx ON public.enquiries(listing_id, created_at DESC);

-- Hosts reply only through this function, so students' own fields can't be changed.
CREATE OR REPLACE FUNCTION public.respond_enquiry(_enquiry uuid, _reply text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF char_length(btrim(coalesce(_reply,''))) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'Reply must be 1 to 1000 characters'; END IF;
  UPDATE enquiries e SET host_reply = btrim(_reply), status = 'responded', responded_at = coalesce(e.responded_at, now())
  FROM listings l WHERE e.id = _enquiry AND l.id = e.listing_id AND l.owner_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Enquiry not found'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.respond_enquiry(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.respond_enquiry(uuid, text) TO authenticated;

-- Median first-response hours; null until 3 answered enquiries exist (no badge without real data).
CREATE OR REPLACE FUNCTION public.listing_response_hours(_listing uuid) RETURNS numeric
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN count(*) >= 3 THEN round((percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM responded_at - created_at)) / 3600)::numeric, 1) END
  FROM enquiries WHERE listing_id = _listing AND responded_at IS NOT NULL AND NOT is_demo
    AND EXISTS (SELECT 1 FROM listings WHERE id = _listing AND status = 'approved');
$$;
GRANT EXECUTE ON FUNCTION public.listing_response_hours(uuid) TO anon, authenticated;