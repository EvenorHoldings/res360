CREATE OR REPLACE FUNCTION public.listing_review_feedback(_listing uuid) RETURNS TABLE(decision text,reason text,recorded_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
 SELECT a.after_data->>'status',a.after_data->>'reason',a.created_at FROM public.audit_log a WHERE a.resource_type='listings' AND a.resource_id=_listing AND a.action='listing_status_review' AND (public.owns_listing(_listing,auth.uid()) OR (public.has_role(auth.uid(),'admin') AND coalesce(auth.jwt()->>'aal','')='aal2')) ORDER BY a.created_at DESC LIMIT 1
$fn$;
REVOKE ALL ON FUNCTION public.listing_review_feedback(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.listing_review_feedback(uuid) TO authenticated;
ALTER POLICY "staff read audit log" ON public.audit_log USING (public.has_role(auth.uid(),'admin') AND coalesce(auth.jwt()->>'aal','')='aal2');