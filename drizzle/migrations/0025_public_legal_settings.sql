ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS office_bearers text,
  ADD COLUMN IF NOT EXISTS legal_service_address text,
  ADD COLUMN IF NOT EXISTS complaints_email text,
  ADD COLUMN IF NOT EXISTS legal_review_complete boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS legal_last_updated date NOT NULL DEFAULT DATE '2026-11-23',
  ADD COLUMN IF NOT EXISTS pricing_host_note text NOT NULL DEFAULT 'Res360 is free to use. Any future paid options will be announced here before they apply.',
  ADD COLUMN IF NOT EXISTS nsfas_deposit_source_url text;

ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS other_fees text;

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
    'emergency_contacts', COALESCE((SELECT jsonb_agg(jsonb_build_object('label', COALESCE(e->>'label', e->>'name'), 'number', COALESCE(e->>'number', e->>'phone')))
       FROM jsonb_array_elements(CASE WHEN jsonb_typeof(emergency_contacts)='array' THEN emergency_contacts ELSE '[]'::jsonb END) e), '[]'::jsonb)
  ) FROM public.site_settings WHERE id = 1
$$;
GRANT EXECUTE ON FUNCTION public.public_site_settings() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.require_photo_for_approval()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.approval_status = 'approved' AND OLD.approval_status IS DISTINCT FROM 'approved')
     OR (NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved') THEN
    IF NOT NEW.is_demo AND COALESCE(array_length(NEW.image_urls,1),0) = 0
       AND NOT EXISTS (SELECT 1 FROM public.listing_images WHERE listing_id = NEW.id) THEN
      RAISE EXCEPTION 'A listing needs at least one photo before it can be approved';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS require_photo_for_approval ON public.listings;
CREATE TRIGGER require_photo_for_approval BEFORE UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.require_photo_for_approval();