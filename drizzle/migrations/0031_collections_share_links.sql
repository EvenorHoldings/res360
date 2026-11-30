CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 60),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX collections_user_idx ON public.collections(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collections TO authenticated;
GRANT ALL ON public.collections TO service_role;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own collections read" ON public.collections FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own collections insert" ON public.collections FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own collections update" ON public.collections FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own collections delete" ON public.collections FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.collection_items (
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, listing_id)
);
GRANT SELECT, INSERT, DELETE ON public.collection_items TO authenticated;
GRANT ALL ON public.collection_items TO service_role;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own items read" ON public.collection_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));
CREATE POLICY "Own items insert" ON public.collection_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));
CREATE POLICY "Own items delete" ON public.collection_items FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = (select auth.uid())));

CREATE TABLE public.share_links (
  token text PRIMARY KEY,
  owner_id uuid NOT NULL,
  listing_id uuid REFERENCES public.listings(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES public.collections(id) ON DELETE CASCADE,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((listing_id IS NULL) <> (collection_id IS NULL))
);
GRANT SELECT, UPDATE ON public.share_links TO authenticated;
GRANT ALL ON public.share_links TO service_role;
ALTER TABLE public.share_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own links read" ON public.share_links FOR SELECT TO authenticated USING ((select auth.uid()) = owner_id);
CREATE POLICY "Own links revoke" ON public.share_links FOR UPDATE TO authenticated USING ((select auth.uid()) = owner_id) WITH CHECK ((select auth.uid()) = owner_id);

-- Creates (or reuses) a link for something the caller owns or can see publicly.
CREATE OR REPLACE FUNCTION public.create_share_link(_listing uuid, _collection uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _t text;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in to create a share link'; END IF;
  IF (_listing IS NULL) = (_collection IS NULL) THEN RAISE EXCEPTION 'Share one residence or one collection'; END IF;
  IF _collection IS NOT NULL AND NOT EXISTS (SELECT 1 FROM collections WHERE id = _collection AND user_id = _uid) THEN
    RAISE EXCEPTION 'Collection not found'; END IF;
  SELECT token INTO _t FROM share_links WHERE owner_id = _uid AND revoked_at IS NULL
    AND listing_id IS NOT DISTINCT FROM _listing AND collection_id IS NOT DISTINCT FROM _collection LIMIT 1;
  IF _t IS NOT NULL THEN RETURN _t; END IF;
  IF (SELECT count(*) FROM share_links WHERE owner_id = _uid AND created_at > now() - interval '1 day') >= 50 THEN
    RAISE EXCEPTION 'Too many share links today'; END IF;
  _t := encode(extensions.gen_random_bytes(18), 'hex');
  INSERT INTO share_links(token, owner_id, listing_id, collection_id) VALUES (_t, _uid, _listing, _collection);
  RETURN _t;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_share_link(uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_share_link(uuid, uuid) TO authenticated;

-- Read-only lookup by token: returns only a title and listing ids; listing rows are then read through public RLS.
CREATE OR REPLACE FUNCTION public.shared_list(_token text) RETURNS TABLE(title text, listing_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(c.name, 'Shared residence'),
         CASE WHEN s.listing_id IS NOT NULL THEN ARRAY[s.listing_id]
              ELSE COALESCE((SELECT array_agg(i.listing_id ORDER BY i.created_at) FROM collection_items i WHERE i.collection_id = s.collection_id), '{}') END
  FROM share_links s LEFT JOIN collections c ON c.id = s.collection_id
  WHERE s.token = _token AND s.revoked_at IS NULL AND char_length(_token) = 36;
$$;
GRANT EXECUTE ON FUNCTION public.shared_list(text) TO anon, authenticated;