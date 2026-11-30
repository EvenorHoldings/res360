import { Link } from '@tanstack/react-router';
import { useCompare } from '@/hooks/use-saved';

/** Floating bar shown once a residence is added to compare. */
export function CompareTray() {
  const { list, clear } = useCompare();
  if (list.length === 0) return null;
  return <div className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-brand-gold bg-brand-navy px-4 py-2 text-sm text-brand-on-dark shadow-lg lg:bottom-6">
    <span>{list.length} of 3 to compare</span>
    <Link to="/compare" search={{ ids: list.join(',') }} className="font-semibold text-brand-gold underline">Compare now</Link>
    <button type="button" onClick={clear} className="underline">Clear</button>
  </div>;
}
