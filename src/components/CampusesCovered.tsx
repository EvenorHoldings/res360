import { GraduationCap } from 'lucide-react';
import { INSTITUTION_CATALOG } from '@/data/institution-catalog';
import { useFeatureFlags } from '@/hooks/use-feature-flag';

/**
 * Names come straight from the institution catalog, so the strip never shows an invented count.
 */
export function CampusesCovered() {
  const flags = useFeatureFlags(['campuses_covered_strip']);
  if (!flags['campuses_covered_strip']) return null;

  const universities = Array.from(new Set(
    INSTITUTION_CATALOG.filter((i) => i.type === 'Public University').map((i) => i.name),
  )).sort();

  return (
    <section aria-labelledby="campuses-covered" className="border-y border-border bg-secondary/40 px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 id="campuses-covered" className="flex items-center gap-2 text-sm font-semibold">
          <GraduationCap className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> Campuses covered
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2 text-xs">
          {universities.map((name) => (
            <li key={name} className="rounded-full border border-photo-line px-3 py-1">{name}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs opacity-75">
          Public universities listed above. TVET colleges and private institutions are in the same directory.
        </p>
      </div>
    </section>
  );
}
