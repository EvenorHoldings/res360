import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { zar } from '@/lib/listings';
import { usePublicSettings } from '@/hooks/use-public-settings';
import { useBudget } from '@/hooks/use-budget';
import { useEffect } from 'react';

type Result = { total: number; upfront: number; perPerson: number; perYear: number; rent: number; months: number; people: number };

/** Budget planner. `anchorId` is the jump target for the nav and footer "Rent calculator" links. */
export function RentCalculator({ initialRent, anchorId = 'rent-calculator' }: { initialRent?: number; anchorId?: string }) {
  const [rent, setRent] = useState(initialRent ? String(initialRent) : '');
  const [months, setMonths] = useState('');
  const [deposit, setDeposit] = useState('');
  const [people, setPeople] = useState('1');
  const [allowance, setAllowance] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const { budget } = useBudget();
  // Pre-fill from the student's saved budget once, without overwriting anything they typed.
  useEffect(() => {
    if (!budget) return;
    if (budget.allowance_zar != null) setAllowance((v) => v || String(budget.allowance_zar));
    if (!initialRent && budget.monthly_budget_zar != null) setRent((v) => v || String(budget.monthly_budget_zar));
  }, [budget, initialRent]);
  const settings = usePublicSettings();
  const preset = Number(settings.nsfas_accommodation_allowance);
  const hasPreset = Number.isFinite(preset) && preset > 0;
  const clear = () => { setResult(null); setError(''); };

  function calculate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = Number(rent), m = Number(months), d = deposit.trim() === '' ? 0 : Number(deposit), p = Number(people);
    if (rent.trim() === '' || !Number.isFinite(r) || r < 0) return setError('Enter a valid monthly rent in rand.');
    if (months.trim() === '' || !Number.isSafeInteger(m) || m < 1 || m > 60) return setError('Enter a whole number of months (1–60).');
    if (!Number.isFinite(d) || d < 0) return setError('Deposit must be zero or more.');
    if (!Number.isSafeInteger(p) || p < 1 || p > 12) return setError('Flatmates must be a whole number from 1 to 12.');
    if (allowance.trim() !== '' && (!Number.isFinite(Number(allowance)) || Number(allowance) < 0)) return setError('Monthly allowance must be zero or more.');
    setError('');
    setResult({ total: r * m + d, upfront: r + d, perPerson: r / p, perYear: r * 12, rent: r, months: m, people: p });
  }

  const input = 'mb-3 min-h-11 w-full rounded-sm border border-input bg-background p-[11px] text-[15px] text-foreground';
  const allowanceNumber = Number(allowance);
  const allowanceSet = allowance.trim() !== '' && Number.isFinite(allowanceNumber) && allowanceNumber >= 0;
  const gap = result && allowanceSet ? allowanceNumber - result.rent : null;

  return (
    <section id={anchorId} aria-labelledby="calcTitle" className="mx-auto w-full max-w-xl scroll-mt-24 text-left">
      <p className="mb-3 text-xs font-semibold text-primary">A LITTLE FORWARD PLANNING</p>
      <h2 id="calcTitle" className="mb-6 text-3xl">Will it fit my budget?</h2>
      <form onSubmit={calculate} noValidate>
        <label htmlFor="rent" className="mb-1 block text-xs opacity-75">Monthly rent (ZAR)</label>
        <input id="rent" type="number" min={0} step={50} inputMode="decimal" placeholder="e.g. 4500" value={rent} onChange={(e) => { setRent(e.target.value); clear(); }} className={input} />
        <label htmlFor="allowance" className="mb-1 block text-xs opacity-75">Monthly allowance (optional)</label>
        <input id="allowance" type="number" min={0} step={50} inputMode="decimal" placeholder="e.g. your NSFAS accommodation allowance" value={allowance} onChange={(e) => { setAllowance(e.target.value); clear(); }} className={input} />
        {hasPreset && (
          <p className="-mt-1 mb-3 flex flex-wrap items-center gap-2 text-xs">
            <Button type="button" size="sm" variant="outline" className="min-h-9"
              onClick={() => { setAllowance(String(preset)); clear(); }}>
              Use NSFAS allowance preset
            </Button>
            <span className="opacity-75">Editable — change it to the amount on your own award letter.</span>
          </p>
        )}
        <label htmlFor="months" className="mb-1 block text-xs opacity-75">Duration (months)</label>
        <input id="months" type="number" min={1} max={60} step={1} inputMode="numeric" placeholder="e.g. 10" value={months} onChange={(e) => { setMonths(e.target.value); clear(); }} className={input} />
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="deposit" className="mb-1 block text-xs opacity-75">Deposit (optional)</label>
            <input id="deposit" type="number" min={0} step={50} inputMode="decimal" placeholder="e.g. 4500" value={deposit} onChange={(e) => { setDeposit(e.target.value); clear(); }} className={input} /></div>
          <div><label htmlFor="people" className="mb-1 block text-xs opacity-75">Split between</label>
            <input id="people" type="number" min={1} max={12} step={1} inputMode="numeric" value={people} onChange={(e) => { setPeople(e.target.value); clear(); }} className={input} /></div>
        </div>
        <Button type="submit" className="min-h-11 w-full rounded-sm">Plan your budget</Button>
        <div aria-live="polite" className="mt-3 min-h-5 text-sm">
          {error ? <p className="text-destructive">{error}</p> : result && (
            <dl className="space-y-1">
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{zar.format(result.total)}</dd></div>
              <div className="flex justify-between"><dt>Due upfront</dt><dd>{zar.format(result.upfront)}</dd></div>
              <div className="flex justify-between"><dt>Per person / month</dt><dd>{zar.format(result.perPerson)}</dd></div>
              <div className="flex justify-between"><dt>Per year</dt><dd>{zar.format(result.perYear)}</dd></div>
              {gap != null && (
                <p className={`pt-1 text-sm font-semibold ${gap >= 0 ? 'text-primary' : 'text-destructive'}`}>
                  {gap >= 0
                    ? `Fits your allowance — ${zar.format(gap)} left over each month.`
                    : `${zar.format(-gap)} more than your allowance each month.`}
                </p>
              )}
              <p className="pt-1 text-xs opacity-75">{zar.format(result.rent)} × {result.months} month{result.months === 1 ? '' : 's'}{result.people > 1 ? `, split ${result.people} ways` : ''}</p>
            </dl>
          )}
        </div>
      </form>
    </section>
  );
}
