import { BadgeCheck } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { completedListingChecks } from '@/lib/listing-review';
import { nsfasLabel } from '@/lib/listing-facts';
import { useFeatureFlags } from '@/hooks/use-feature-flag';
import type { Listing } from '@/lib/listings';

/**
 * "Verified by Res360" appears only when a reviewer actually recorded something.
 * The tooltip names each check and its date, so the badge never claims more than the record supports.
 */
export function VerifiedBadge({ listing, className = '' }: { listing: Listing; className?: string }) {
  const flags = useFeatureFlags(['verified_badge']);
  const checks = completedListingChecks(listing);
  const nsfas = nsfasLabel(listing) === 'NSFAS-accredited';
  if (!flags['verified_badge'] || (!checks.length && !nsfas)) return null;

  const lines = [
    ...checks.map((c) => `${c.label} on ${new Date(c.completedAt).toLocaleDateString('en-ZA')}`),
    ...(nsfas ? ['NSFAS accreditation confirmed against a provider source'] : []),
  ];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} className={`inline-flex items-center gap-1 rounded-full border border-brand-gold px-2 py-1 text-xs font-semibold ${className}`}>
            <BadgeCheck size={14} aria-hidden="true" /> Verified by Res360
          </span>
        </TooltipTrigger>
        <TooltipContent role="tooltip" className="max-w-xs">
          <p className="font-semibold">What Res360 checked</p>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs">
            {lines.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <p className="mt-2 text-xs opacity-80">A Res360 reviewer recorded these checks. Prices and availability still come from the provider.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
