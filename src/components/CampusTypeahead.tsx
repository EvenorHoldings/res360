import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { matchingInstitutions, type InstitutionEntry } from '@/data/institution-catalog';
import { POPULAR_CAMPUS_CHIPS } from '@/data/popular-campus-chips';

export type CampusSelection = { institution: string; province: string; city: string };

type Props = {
  label?: string;
  placeholder?: string;
  initialInstitution?: string;
  onSelect: (selection: CampusSelection | null) => void;
  className?: string;
  inputClassName?: string;
  showChips?: boolean;
  chipsClassName?: string;
  idPrefix?: string;
};

/** One typeahead for "which campus" — it carries the province and city with the match, so no separate dropdowns. */
export function CampusTypeahead({
  label = 'Which campus are you studying at?',
  placeholder = 'Type a campus, university or college',
  initialInstitution = '',
  onSelect,
  className = '',
  inputClassName = '',
  showChips = true,
  chipsClassName = '',
  idPrefix = 'campus',
}: Props) {
  const [text, setText] = useState(initialInstitution);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = `${idPrefix}-campus-listbox`;
  const inputId = `${idPrefix}-campus-input`;

  const results = useMemo(() => (text.trim() ? matchingInstitutions(text).slice(0, 8) : []), [text]);

  useEffect(() => {
    const away = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const pick = (entry: InstitutionEntry) => {
    setText(entry.name);
    setOpen(false);
    setActive(-1);
    onSelect({ institution: entry.name, province: entry.province, city: entry.city });
  };

  const clear = () => { setText(''); setOpen(false); setActive(-1); onSelect(null); };

  function keys(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!results.length) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % results.length : (i - 1 + results.length) % results.length));
    } else if (e.key === 'Enter') {
      const chosen = active >= 0 ? results[active] : undefined;
      if (open && chosen) { e.preventDefault(); pick(chosen); }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className={className} ref={wrap}>
      <label htmlFor={inputId} className="text-sm">{label}</label>
      <div className="relative mt-1">
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 && results[active] ? `${idPrefix}-opt-${active}` : undefined}
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onChange={(e) => { setText(e.target.value); setOpen(true); setActive(-1); if (!e.target.value.trim()) onSelect(null); }}
          onKeyDown={keys}
          onFocus={() => { if (results.length) setOpen(true); }}
          className={inputClassName}
        />
        {text.trim() && (
          <button type="button" onClick={clear} aria-label="Clear campus"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 opacity-80 hover:opacity-100">
            <X size={16} aria-hidden="true" />
          </button>
        )}
        {open && results.length > 0 && (
          <ul id={listId} role="listbox" aria-label="Campus matches"
            className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-sm border border-input bg-background text-foreground shadow-lg">
            {results.map((entry, i) => (
              <li key={entry.id} id={`${idPrefix}-opt-${i}`} role="option" aria-selected={i === active}
                onMouseEnter={() => setActive(i)} onClick={() => pick(entry)}
                className="flex min-h-11 cursor-pointer flex-col justify-center px-3 py-2 text-sm hover:bg-accent">
                <span>{entry.name}</span>
                <span className="text-xs opacity-75">{entry.city}, {entry.province}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {showChips && (
        <div role="group" aria-label="Popular campuses" className={`mt-3 flex flex-wrap gap-2 ${chipsClassName}`}>
          {POPULAR_CAMPUS_CHIPS.map((chip) => (
            <button key={chip.label} type="button"
              onClick={() => { const found = matchingInstitutions(chip.institution).find((x) => x.name === chip.institution); if (found) pick(found); }}
              className="min-h-9 rounded-sm border border-photo-line px-3 text-sm hover:underline">
              {chip.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
