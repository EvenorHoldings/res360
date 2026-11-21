import type { Listing } from '@/lib/listings';
import { completedListingChecks } from '@/lib/listing-review';
import { useFeatureFlags } from '@/hooks/use-feature-flag';

export function ListingCheckLabels({ listing }: { listing: Listing }) {
  const flags = useFeatureFlags(['listing_review_workflow']);
  if (!flags['listing_review_workflow']) return null;
  const checks = completedListingChecks(listing);
  if (!checks.length) return null;
  return <ul className="mt-3 flex flex-wrap gap-2 text-xs" aria-label="Recorded listing checks">
    {checks.map(check => <li key={check.value} className="rounded border border-photo-line px-2 py-1">
      {check.label} · <time dateTime={check.completedAt}>{new Date(check.completedAt).toLocaleDateString('en-ZA')}</time>
    </li>)}
  </ul>;
}