ALTER TABLE public.listings ADD COLUMN approval_status text NOT NULL DEFAULT 'submitted', ADD COLUMN identity_checked_at timestamptz, ADD COLUMN authority_reviewed_at timestamptz, ADD COLUMN details_reviewed_at timestamptz, ADD COLUMN availability_confirmed_at timestamptz;
UPDATE public.listings SET approval_status=CASE status WHEN 'approved' THEN 'approved' WHEN 'rejected' THEN 'rejected' WHEN 'stale' THEN 'expired' ELSE 'submitted' END;
ALTER TABLE public.listings ADD CONSTRAINT listings_approval_status_check CHECK (approval_status IN ('draft','submitted','pending_review','information_required','approved','rejected','suspended','expired'));
CREATE INDEX listings_approval_queue ON public.listings(approval_status,created_at DESC);
CREATE OR REPLACE FUNCTION public.guard_listing_review() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE trusted boolean := coalesce(current_setting('res360.review_workflow',true),'')='on';
BEGIN
 IF TG_OP='INSERT' THEN
  NEW.approval_status=CASE WHEN NEW.approval_status='draft' THEN 'draft' ELSE 'submitted' END;
  NEW.identity_checked_at=NULL; NEW.authority_reviewed_at=NULL; NEW.details_reviewed_at=NULL; NEW.availability_confirmed_at=NULL;
 ELSE
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN RAISE EXCEPTION 'Listing ownership cannot be changed through review'; END IF;
  IF NOT trusted THEN
   IF NEW.approval_status IS DISTINCT FROM OLD.approval_status OR NEW.identity_checked_at IS DISTINCT FROM OLD.identity_checked_at OR NEW.authority_reviewed_at IS DISTINCT FROM OLD.authority_reviewed_at OR NEW.details_reviewed_at IS DISTINCT FROM OLD.details_reviewed_at OR NEW.availability_confirmed_at IS DISTINCT FROM OLD.availability_confirmed_at THEN RAISE EXCEPTION 'Use the protected listing review workflow'; END IF;
   IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF coalesce(current_setting('res360.trusted_status',true),'')<>'on' THEN RAISE EXCEPTION 'Use the protected listing review workflow'; END IF;
    NEW.approval_status=CASE NEW.status WHEN 'stale' THEN 'expired' WHEN 'approved' THEN 'approved' WHEN 'rejected' THEN 'rejected' ELSE 'submitted' END;
   END IF;
  END IF;
  IF ROW(NEW.title,NEW.location,NEW.description,NEW.monthly_rent,NEW.deposit_zar,NEW.image_urls,NEW.amenities,NEW.beds,NEW.available_from,NEW.room_type,NEW.campus_id) IS DISTINCT FROM ROW(OLD.title,OLD.location,OLD.description,OLD.monthly_rent,OLD.deposit_zar,OLD.image_urls,OLD.amenities,OLD.beds,OLD.available_from,OLD.room_type,OLD.campus_id) THEN
   NEW.details_reviewed_at=NULL; NEW.availability_confirmed_at=NULL;
   IF OLD.approval_status='approved' THEN NEW.status='pending'; NEW.approval_status='pending_review'; END IF;
  END IF;
 END IF;
 IF NEW.approval_status='approved' AND (NEW.status<>'approved' OR NEW.readiness_status NOT IN ('not_started','approved')) THEN RAISE EXCEPTION 'Readiness approval required before publication'; END IF;
 RETURN NEW;
END $fn$;
CREATE TRIGGER zz_listing_review_guard BEFORE INSERT OR UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.guard_listing_review();
CREATE OR REPLACE FUNCTION public.admin_review_listing(_listing uuid,_status text,_reason text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE l public.listings; previous text;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') OR coalesce(auth.jwt()->>'aal','')<>'aal2' THEN RAISE EXCEPTION 'Administrator with two-step verification required'; END IF;
 IF _status NOT IN ('draft','submitted','pending_review','information_required','approved','rejected','suspended','expired') OR _status IS NULL OR length(trim(coalesce(_reason,''))) NOT BETWEEN 10 AND 2000 THEN RAISE EXCEPTION 'Select a valid status and provide a reason of 10 to 2000 characters'; END IF;
 SELECT * INTO l FROM public.listings WHERE id=_listing FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Listing not found'; END IF;
 IF l.owner_id=auth.uid() THEN RAISE EXCEPTION 'An independent administrator must review this listing'; END IF;
 IF _status='approved' AND (l.readiness_status NOT IN ('not_started','approved') OR EXISTS(SELECT 1 FROM public.corrective_actions WHERE listing_id=_listing AND status<>'closed') OR (l.confidence='low' AND l.verification_status<>'res360_verified')) THEN RAISE EXCEPTION 'Readiness, open corrective actions and directory confidence must be resolved before approval'; END IF;
 previous=l.approval_status;
 PERFORM set_config('res360.review_workflow','on',true);
 UPDATE public.listings SET approval_status=_status,status=CASE _status WHEN 'approved' THEN 'approved' WHEN 'rejected' THEN 'rejected' WHEN 'suspended' THEN 'rejected' WHEN 'expired' THEN 'stale' ELSE 'pending' END,published_at=CASE WHEN _status='approved' THEN coalesce(published_at,now()) ELSE published_at END WHERE id=_listing;
 PERFORM set_config('res360.review_workflow','',true);
 INSERT INTO public.audit_log(actor_id,resource_type,resource_id,action,before_data,after_data) VALUES(auth.uid(),'listings',_listing,'listing_status_review',jsonb_build_object('status',previous),jsonb_build_object('status',_status,'reason',trim(_reason)));
END $fn$;
REVOKE ALL ON FUNCTION public.admin_review_listing(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_review_listing(uuid,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.admin_record_listing_check(_listing uuid,_check text,_completed boolean,_reason text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE l public.listings;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') OR coalesce(auth.jwt()->>'aal','')<>'aal2' THEN RAISE EXCEPTION 'Administrator with two-step verification required'; END IF;
 IF _check IS NULL OR _check NOT IN ('identity','authority','details','availability') OR _completed IS NULL OR length(trim(coalesce(_reason,''))) NOT BETWEEN 10 AND 2000 THEN RAISE EXCEPTION 'Select a check and record its evidence reference in 10 to 2000 characters'; END IF;
 SELECT * INTO l FROM public.listings WHERE id=_listing FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Listing not found'; END IF;
 IF l.owner_id=auth.uid() THEN RAISE EXCEPTION 'An independent administrator must record this check'; END IF;
 PERFORM set_config('res360.review_workflow','on',true);
 UPDATE public.listings SET identity_checked_at=CASE WHEN _check='identity' THEN CASE WHEN _completed THEN now() END ELSE identity_checked_at END,authority_reviewed_at=CASE WHEN _check='authority' THEN CASE WHEN _completed THEN now() END ELSE authority_reviewed_at END,details_reviewed_at=CASE WHEN _check='details' THEN CASE WHEN _completed THEN now() END ELSE details_reviewed_at END,availability_confirmed_at=CASE WHEN _check='availability' THEN CASE WHEN _completed THEN now() END ELSE availability_confirmed_at END,last_confirmed_at=CASE WHEN _check='availability' AND _completed THEN now() ELSE last_confirmed_at END WHERE id=_listing;
 PERFORM set_config('res360.review_workflow','',true);
 INSERT INTO public.audit_log(actor_id,resource_type,resource_id,action,after_data) VALUES(auth.uid(),'listings',_listing,'listing_check_review',jsonb_build_object('check',_check,'completed',_completed,'reason',trim(_reason)));
END $fn$;
REVOKE ALL ON FUNCTION public.admin_record_listing_check(uuid,text,boolean,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_record_listing_check(uuid,text,boolean,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.submit_listing_for_review(_listing uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
BEGIN
 IF NOT public.owns_listing(_listing,auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
 PERFORM 1 FROM public.listings WHERE id=_listing AND approval_status IN ('draft','information_required','rejected') FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Only drafts or listings returned for changes can be submitted'; END IF;
 PERFORM set_config('res360.review_workflow','on',true); PERFORM set_config('res360.trusted_status','on',true);
 UPDATE public.listings SET approval_status='submitted',status='pending' WHERE id=_listing;
 PERFORM set_config('res360.review_workflow','',true); PERFORM set_config('res360.trusted_status','',true);
END $fn$;
REVOKE ALL ON FUNCTION public.submit_listing_for_review(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_listing_for_review(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.confirm_listing_available(_listing uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
BEGIN
 IF NOT public.owns_listing(_listing,auth.uid()) THEN RAISE EXCEPTION 'not allowed'; END IF;
 PERFORM 1 FROM public.listings WHERE id=_listing FOR UPDATE;
 PERFORM set_config('res360.review_workflow','on',true); PERFORM set_config('res360.trusted_status','on',true);
 UPDATE public.listings SET last_confirmed_at=now(),availability_confirmed_at=now(),status=CASE WHEN status='stale' THEN 'approved' ELSE status END,approval_status=CASE WHEN approval_status='expired' AND status='stale' THEN 'approved' ELSE approval_status END WHERE id=_listing;
 PERFORM set_config('res360.review_workflow','',true); PERFORM set_config('res360.trusted_status','',true);
END $fn$;
CREATE OR REPLACE FUNCTION public.log_listing_review() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
BEGIN
 IF TG_OP='INSERT' OR ROW(NEW.approval_status,NEW.identity_checked_at,NEW.authority_reviewed_at,NEW.details_reviewed_at,NEW.availability_confirmed_at) IS DISTINCT FROM ROW(OLD.approval_status,OLD.identity_checked_at,OLD.authority_reviewed_at,OLD.details_reviewed_at,OLD.availability_confirmed_at) THEN
 INSERT INTO public.audit_log(actor_id,resource_type,resource_id,action,before_data,after_data) VALUES(auth.uid(),'listings',NEW.id,'listing_workflow_change',CASE WHEN TG_OP='UPDATE' THEN jsonb_build_object('status',OLD.approval_status) END,jsonb_build_object('status',NEW.approval_status,'identity_checked_at',NEW.identity_checked_at,'authority_reviewed_at',NEW.authority_reviewed_at,'details_reviewed_at',NEW.details_reviewed_at,'availability_confirmed_at',NEW.availability_confirmed_at));
 END IF;
 RETURN NEW;
END $fn$;
CREATE TRIGGER listing_review_history AFTER INSERT OR UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.log_listing_review();