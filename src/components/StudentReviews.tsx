import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useFeatureFlags } from '@/hooks/use-feature-flag';

type Review = { rating: number; comment: string | null; created_at: string };

/**
 * Real student reviews only. With no reviews stored for this residence the module renders nothing —
 * no placeholder scores, no invented comments.
 */
export function StudentReviews({ listingId }: { listingId: string }) {
  const flags = useFeatureFlags(['student_reviews']);
  const [rows, setRows] = useState<Review[]>([]);

  useEffect(() => {
    let live = true;
    setRows([]);
    if (!flags['student_reviews']) return;
    void supabase.from('reviews')
      .select('rating, comment, created_at')
      .eq('listing_id', listingId)
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }) => { if (live && data) setRows(data as Review[]); });
    return () => { live = false; };
  }, [flags['student_reviews'], listingId]);

  if (!rows.length) return null;
  const average = rows.reduce((sum, r) => sum + r.rating, 0) / rows.length;

  return (
    <section className="mt-6 border-t border-photo-line pt-5" aria-labelledby="student-reviews">
      <h2 id="student-reviews" className="text-lg">Student reviews</h2>
      <p className="mt-1 flex items-center gap-2 text-sm">
        <span className="flex items-center gap-1" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={15} fill={n <= Math.round(average) ? 'currentColor' : 'none'} />)}
        </span>
        <span>{average.toFixed(1)} from {rows.length} {rows.length === 1 ? 'review' : 'reviews'}</span>
      </p>
      <ul className="mt-3 space-y-3 text-sm">
        {rows.map((r) => (
          <li key={`${r.created_at}-${r.rating}`} className="rounded-lg border border-photo-line p-3">
            <p className="flex items-center gap-2 text-xs opacity-80">
              <span aria-hidden="true">{r.rating}/5</span>
              <time dateTime={r.created_at}>{new Date(r.created_at).toLocaleDateString('en-ZA')}</time>
            </p>
            {r.comment && <p className="mt-1">{r.comment}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
