import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PHOTO_BUCKET, storedPhotoPath } from '@/lib/residence-photos';

/** Short-lived signed URLs retain the listing's RLS visibility; never persist them. */
export function ResidencePhoto({ src, alt, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [resolved, setResolved] = useState<{ source: string; url: string } | null>(null);
  const path = src ? storedPhotoPath(src) : null;
  useEffect(() => {
    if (!path || !src) return;
    let live = true;
    const load = () => { void supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, 300).then(({ data }) => { if (live) setResolved(data ? { source: src, url: data.signedUrl } : null); }); };
    load(); const timer = setInterval(load, 240_000);
    return () => { live = false; clearInterval(timer); };
  }, [path, src]);
  const url = path ? (resolved && resolved.source === src ? resolved.url : undefined) : (src?.startsWith('https://') ? src : undefined);
  return url ? <img {...props} src={url} alt={alt} /> : <div className={props.className} role="img" aria-label={alt || 'Residence photo unavailable'} />;
}