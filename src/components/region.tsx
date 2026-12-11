import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe2, Search, Check, Clock } from "lucide-react";
import { useStore } from "@/lib/store";
import { COUNTRIES, CURRENCIES, countryByCode } from "@/lib/taxonomy";
import { searchTimezones, timezoneLabel } from "@/lib/timezones";
import { tzAbbrev } from "@/lib/utils";
import { cn } from "./ui";

// ---------------------------------------------------------------------------
// Searchable IANA timezone selector (spec §3.1) — by city, country or zone name.
// Reusable in the header menu, booking, registration, onboarding and settings.
// ---------------------------------------------------------------------------
export function TimezoneSelect({
  value,
  onChange,
  compact,
}: {
  value: string;
  onChange: (tz: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const results = searchTimezones(q, 10);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQ("");
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className={cn("flex items-center gap-2 rounded-lg border border-[color:var(--border)] bg-white px-2.5 dark:bg-white/5", compact ? "py-1.5" : "py-2")}>
        <Search className="h-4 w-4 shrink-0 text-ink-faint" />
        <input
          value={open ? q : timezoneLabel(value)}
          onFocus={() => { setOpen(true); setQ(""); }}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search city, country or zone…"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none dark:text-sage-50"
          aria-label="Select timezone"
        />
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
      </div>
      {open && (
        <ul className="scroll-area absolute z-[70] mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-[color:var(--border)] bg-white p-1 shadow-lift dark:bg-[#122623]" role="listbox">
          {results.length === 0 && <li className="px-3 py-2 text-xs text-ink-muted">No matching timezone — try a city or country.</li>}
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => { onChange(r.id); setOpen(false); setQ(""); }}
                className={cn("flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-sage-50 dark:hover:bg-white/5", r.id === value && "bg-sage-50 dark:bg-white/5")}
                role="option"
                aria-selected={r.id === value}
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-forest-400" />
                <span className="min-w-0 flex-1 truncate">{r.label}</span>
                <span className="shrink-0 text-[11px] text-ink-faint">{tzAbbrev(r.id)}</span>
                {r.id === value && <Check className="h-3.5 w-3.5 shrink-0 text-forest" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Header region menu: country, currency and timezone together (spec §3.1, §4).
// Each preference is independent (spec §3.3) — changing country does not force a
// currency or timezone.
// ---------------------------------------------------------------------------
export function RegionMenu({ compact }: { compact?: boolean }) {
  const { country, setCountry, currency, setCurrency, timezone, setTimezone } = useStore();
  const [open, setOpen] = useState(false);
  const c = countryByCode(country);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-xl border border-[color:var(--border)] px-3 py-2 text-sm hover:border-forest/40 focus-ring"
        aria-label="Region, currency and timezone"
      >
        <span>{c?.flag}</span>
        {!compact && <span className="font-medium">{country}</span>}
        <span className="text-ink-muted">·</span>
        <span className="font-medium">{currency}</span>
        <span className="text-ink-muted">·</span>
        <span className="inline-flex items-center gap-1 font-medium"><Globe2 className="h-3.5 w-3.5" />{tzAbbrev(timezone)}</span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-[color:var(--border)] bg-white p-3 shadow-lift dark:bg-[#122623]">
            <label className="text-xs font-medium text-ink-muted">Country / region</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--border)] bg-white px-2 py-1.5 text-sm dark:bg-white/5">
              {COUNTRIES.map((o) => <option key={o.code} value={o.code}>{o.flag} {o.name}</option>)}
            </select>
            <label className="mt-3 block text-xs font-medium text-ink-muted">Display currency</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--border)] bg-white px-2 py-1.5 text-sm dark:bg-white/5">
              {CURRENCIES.map((o) => <option key={o.code} value={o.code}>{o.code} — {o.name}</option>)}
            </select>
            <label className="mt-3 block text-xs font-medium text-ink-muted">Timezone</label>
            <div className="mt-1"><TimezoneSelect value={timezone} onChange={(tz) => setTimezone(tz, true)} compact /></div>
            <p className="mt-2 text-[11px] text-ink-muted">Times show in your timezone. Conversions are estimates; the final billing currency is shown at checkout.</p>
          </div>
        </>
      )}
    </div>
  );
}
