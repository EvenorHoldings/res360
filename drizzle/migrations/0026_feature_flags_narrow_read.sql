DROP POLICY IF EXISTS "Flags are public" ON public.feature_flags;
REVOKE SELECT ON public.feature_flags FROM anon;

CREATE OR REPLACE FUNCTION public.feature_flag_states(_keys text[])
RETURNS TABLE(key text, enabled boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT f.key, f.enabled FROM public.feature_flags f
  WHERE f.key = ANY(_keys) AND coalesce(array_length(_keys,1),0) <= 50
$$;
REVOKE EXECUTE ON FUNCTION public.feature_flag_states(text[]) FROM public;
GRANT EXECUTE ON FUNCTION public.feature_flag_states(text[]) TO anon, authenticated, service_role;