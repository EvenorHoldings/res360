CREATE POLICY "residence photo upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='residence-photos' AND EXISTS(SELECT 1 FROM public.feature_flags WHERE key='residence_photo_uploads' AND enabled) AND split_part(name,'/',1)=auth.uid()::text AND name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$' AND EXISTS(SELECT 1 FROM public.listings l WHERE l.id::text=split_part(name,'/',2) AND l.owner_id=auth.uid() AND NOT l.is_demo));
CREATE POLICY "residence photo read" ON storage.objects FOR SELECT TO anon,authenticated USING (bucket_id='residence-photos' AND EXISTS(SELECT 1 FROM public.listings l WHERE l.id::text=split_part(name,'/',2) AND (('residence-photos/'||name)=ANY(l.image_urls) OR l.owner_id=auth.uid())));
CREATE POLICY "residence photo delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='residence-photos' AND split_part(name,'/',1)=auth.uid()::text AND EXISTS(SELECT 1 FROM public.listings l WHERE l.id::text=split_part(name,'/',2) AND l.owner_id=auth.uid() AND NOT (('residence-photos/'||name)=ANY(l.image_urls))));
CREATE OR REPLACE FUNCTION public.change_residence_photo(_listing uuid,_path text,_remove boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE current_urls text[]; uid uuid:=auth.uid(); BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.feature_flags WHERE key='residence_photo_uploads' AND enabled) THEN RAISE EXCEPTION 'Photo uploads are switched off'; END IF;
 SELECT image_urls INTO current_urls FROM public.listings WHERE id=_listing AND owner_id=uid AND NOT is_demo FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Residence not available'; END IF;
 IF _path !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$' OR split_part(_path,'/',1)<>uid::text OR split_part(_path,'/',2)<>_listing::text THEN RAISE EXCEPTION 'Invalid photo path'; END IF;
 IF _remove THEN current_urls:=array_remove(current_urls,'residence-photos/'||_path);
 ELSE
 IF NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='residence-photos' AND name=_path AND metadata->>'mimetype'='image/webp' AND (metadata->>'size')::bigint BETWEEN 1 AND 2097152) THEN RAISE EXCEPTION 'Uploaded WebP photo required'; END IF;
 IF ('residence-photos/'||_path)=ANY(current_urls) THEN RETURN; END IF;
 IF cardinality(current_urls)>=20 THEN RAISE EXCEPTION 'Maximum 20 photos'; END IF;
 current_urls:=array_append(current_urls,'residence-photos/'||_path);
 END IF;
 UPDATE public.listings SET image_urls=current_urls WHERE id=_listing AND owner_id=uid;
 END $$;
REVOKE ALL ON FUNCTION public.change_residence_photo(uuid,text,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.change_residence_photo(uuid,text,boolean) TO authenticated;