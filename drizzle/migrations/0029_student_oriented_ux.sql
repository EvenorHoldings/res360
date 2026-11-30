ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS nsfas_accommodation_allowance numeric;

CREATE OR REPLACE FUNCTION public.public_site_settings()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'information_officer_name', information_officer_name,
    'information_officer_email', information_officer_email,
    'office_bearers', office_bearers,
    'legal_service_address', legal_service_address,
    'complaints_email', complaints_email,
    'legal_review_complete', legal_review_complete,
    'legal_last_updated', legal_last_updated,
    'pricing_host_note', pricing_host_note,
    'nsfas_deposit_source_url', CASE WHEN nsfas_deposit_source_url LIKE 'https://%' THEN nsfas_deposit_source_url END,
    'nsfas_accommodation_allowance', CASE
      WHEN nsfas_accommodation_allowance IS NOT NULL AND nsfas_accommodation_allowance > 0
      THEN nsfas_accommodation_allowance END,
    'emergency_contacts', COALESCE((SELECT jsonb_agg(jsonb_build_object('label', COALESCE(e->>'label', e->>'name'), 'number', COALESCE(e->>'number', e->>'phone')))
       FROM jsonb_array_elements(CASE WHEN jsonb_typeof(emergency_contacts)='array' THEN emergency_contacts ELSE '[]'::jsonb END) e), '[]'::jsonb)
  ) FROM public.site_settings WHERE id = 1
$$;
GRANT EXECUTE ON FUNCTION public.public_site_settings() TO anon, authenticated;

INSERT INTO public.feature_flags(key)
  VALUES ('student_reviews'), ('mobile_sticky_bar'), ('campuses_covered_strip'), ('verified_badge')
  ON CONFLICT (key) DO NOTHING;

UPDATE public.feature_flags SET enabled = true, updated_at = now()
  WHERE key IN ('student_reviews', 'mobile_sticky_bar', 'campuses_covered_strip', 'verified_badge');
