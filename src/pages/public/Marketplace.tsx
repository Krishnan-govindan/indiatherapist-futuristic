import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { SlidersHorizontal, LayoutGrid, List, X, Search as SearchIcon, Sparkles, RotateCcw } from "lucide-react";
import { SearchBar } from "@/components/search";
import { TherapistCard } from "@/components/therapist";
import { Button, Badge, Chip, Select, Checkbox, Switch, Modal, EmptyState, Skeleton, cn } from "@/components/ui";
import { CONCERNS, LANGUAGES, CATEGORY_LABELS, concernLabel, languageLabel } from "@/lib/taxonomy";
import { searchTherapists, type SearchFilters, type SortKey, type QueryInterpretation } from "@/lib/services";
import { useStore } from "@/lib/store";
import type { TherapistPublicProfile } from "@/lib/types";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended match" },
  { value: "availability", label: "Earliest availability" },
  { value: "rating", label: "Highest rated" },
  { value: "reviews", label: "Most reviewed" },
  { value: "experience", label: "Most experienced" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS).filter((k) => k !== "psychiatrist");
const AVAIL = [
  { value: "any", label: "Any time" },
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "By tomorrow" },
  { value: "week", label: "This week" },
] as const;

function FilterPanel({ filters, set }: { filters: SearchFilters; set: (f: Partial<SearchFilters>) => void }) {
  const toggleArr = (key: "concerns" | "languages" | "categories" | "durations", val: string | number) => {
    const cur = (filters[key] as (string | number)[]) ?? [];
    set({ [key]: cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val] } as Partial<SearchFilters>);
  };
  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="border-b border-[color:var(--border)] py-4 last:border-0">
      <h4 className="mb-2.5 text-sm font-semibold">{title}</h4>
      {children}
    </div>
  );
  return (
    <div className="scroll-area max-h-[calc(100vh-10rem)] overflow-y-auto pr-1">
      <Group title="Availability">
        <div className="grid grid-cols-2 gap-1.5">
          {AVAIL.map((a) => (
            <button key={a.value} onClick={() => set({ availability: a.value })} className={cn("rounded-lg border px-2 py-1.5 text-xs font-medium", filters.availability === a.value ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")}>{a.label}</button>
          ))}
        </div>
      </Group>
      <Group title="Concern / specialization">
        <div className="max-h-44 space-y-1.5 overflow-y-auto scroll-area">
          {CONCERNS.map((c) => (
            <Checkbox key={c.id} checked={filters.concerns?.includes(c.id) ?? false} onChange={() => toggleArr("concerns", c.id)} label={c.label} />
          ))}
        </div>
      </Group>
      <Group title="Spoken language">
        <div className="max-h-40 space-y-1.5 overflow-y-auto scroll-area">
          {LANGUAGES.map((l) => (
            <Checkbox key={l.code} checked={filters.languages?.includes(l.code) ?? false} onChange={() => toggleArr("languages", l.code)} label={<span>{l.label}{l.nativeLabel && <span className="ml-1.5 font-indic text-ink-muted">{l.nativeLabel}</span>}</span>} />
          ))}
        </div>
      </Group>
      <Group title="Professional category">
        <div className="space-y-1.5">
          {CATEGORY_KEYS.map((k) => (
            <Checkbox key={k} checked={filters.categories?.includes(k) ?? false} onChange={() => toggleArr("categories", k)} label={CATEGORY_LABELS[k as keyof typeof CATEGORY_LABELS]} />
          ))}
        </div>
      </Group>
      <Group title="Therapist gender">
        <div className="grid grid-cols-2 gap-1.5">
          {["any", "female", "male", "nonbinary"].map((g) => (
            <button key={g} onClick={() => set({ gender: g })} className={cn("rounded-lg border px-2 py-1.5 text-xs font-medium capitalize", (filters.gender ?? "any") === g ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")}>{g === "nonbinary" ? "Non-binary" : g}</button>
          ))}
        </div>
      </Group>
      <Group title={`Minimum experience: ${filters.minExperience ?? 0} yrs`}>
        <input type="range" min={0} max={25} value={filters.minExperience ?? 0} onChange={(e) => set({ minExperience: Number(e.target.value) })} className="w-full accent-[#215B50]" />
      </Group>
      <Group title={`Fee up to $${filters.feeRange?.[1] ?? 150}`}>
        <input type="range" min={10} max={150} step={5} value={filters.feeRange?.[1] ?? 150} onChange={(e) => set({ feeRange: [0, Number(e.target.value)] })} className="w-full accent-[#215B50]" />
        <p className="mt-1 text-xs text-ink-muted">Starting session fee (USD basis)</p>
      </Group>
      <Group title="Session duration">
        <div className="grid grid-cols-4 gap-1.5">
          {[30, 45, 60, 90].map((d) => (
            <button key={d} onClick={() => toggleArr("durations", d)} className={cn("rounded-lg border px-1 py-1.5 text-xs font-medium", filters.durations?.includes(d) ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")}>{d}m</button>
          ))}
        </div>
      </Group>
      <Group title="Minimum rating">
        <div className="flex gap-1.5">
          {[0, 3.5, 4, 4.5].map((r) => (
            <button key={r} onClick={() => set({ minRating: r })} className={cn("flex-1 rounded-lg border px-1 py-1.5 text-xs font-medium", (filters.minRating ?? 0) === r ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")}>{r === 0 ? "Any" : `${r}+`}</button>
          ))}
        </div>
      </Group>
      <Group title="Other">
        <div className="space-y-3">
          <Switch checked={filters.verifiedOnly ?? false} onChange={(v) => set({ verifiedOnly: v })} label="Verified credentials only" />
          <Switch checked={filters.nriOnly ?? false} onChange={(v) => set({ nriOnly: v })} label="Experience supporting NRIs" />
          <Switch checked={filters.couplesOnly ?? false} onChange={(v) => set({ couplesOnly: v })} label="Supports couples" />
          <Switch checked={filters.acceptingOnly ?? false} onChange={(v) => set({ acceptingOnly: v })} label="Accepting new clients" />
        </div>
      </Group>
    </div>
  );
}

const EMPTY_FILTERS: SearchFilters = { availability: "any", gender: "any", feeRange: [0, 150], minRating: 0 };

export function Marketplace() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { client, country, timezone } = useStore();

  const [filters, setFilters] = useState<SearchFilters>(() => ({
    ...EMPTY_FILTERS,
    query: params.get("q") ?? "",
    concerns: params.get("concern") ? [params.get("concern") as string] : [],
    languages: params.get("lang") ? [params.get("lang") as string] : [],
  }));
  const [sort, setSort] = useState<SortKey>("recommended");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [queryInput, setQueryInput] = useState(filters.query ?? "");
  const [sheetOpen, setSheetOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<TherapistPublicProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [interp, setInterp] = useState<QueryInterpretation | null>(null);

  const set = (f: Partial<SearchFilters>) => { setFilters((prev) => ({ ...prev, ...f })); setPage(1); };

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      const res = await searchTherapists({ ...filters, clientCountry: country, clientTimezone: timezone }, sort, page, 12, client.preferences);
      if (!active) return;
      setItems(res.items);
      setTotal(res.total);
      setInterp(res.interpretation);
      setLoading(false);
    }, 180);
    return () => { active = false; clearTimeout(timer); };
  }, [filters, sort, page, country, timezone, client.preferences]);

  const totalPages = Math.max(1, Math.ceil(total / 12));

  const activeChips = useMemo(() => {
    const chips: { label: string; clear: () => void }[] = [];
    filters.concerns?.forEach((c) => chips.push({ label: concernLabel(c), clear: () => set({ concerns: filters.concerns?.filter((x) => x !== c) }) }));
    filters.languages?.forEach((l) => chips.push({ label: languageLabel(l), clear: () => set({ languages: filters.languages?.filter((x) => x !== l) }) }));
    filters.categories?.forEach((c) => chips.push({ label: CATEGORY_LABELS[c as keyof typeof CATEGORY_LABELS], clear: () => set({ categories: filters.categories?.filter((x) => x !== c) }) }));
    if (filters.gender && filters.gender !== "any") chips.push({ label: `Gender: ${filters.gender}`, clear: () => set({ gender: "any" }) });
    if (filters.availability && filters.availability !== "any") chips.push({ label: AVAIL.find((a) => a.value === filters.availability)!.label, clear: () => set({ availability: "any" }) });
    if (filters.minExperience) chips.push({ label: `${filters.minExperience}+ yrs`, clear: () => set({ minExperience: 0 }) });
    if (filters.verifiedOnly) chips.push({ label: "Verified only", clear: () => set({ verifiedOnly: false }) });
    if (filters.nriOnly) chips.push({ label: "NRI experience", clear: () => set({ nriOnly: false }) });
    if (filters.couplesOnly) chips.push({ label: "Couples", clear: () => set({ couplesOnly: false }) });
    if (filters.acceptingOnly) chips.push({ label: "Accepting new", clear: () => set({ acceptingOnly: false }) });
    if (filters.minRating) chips.push({ label: `${filters.minRating}★+`, clear: () => set({ minRating: 0 }) });
    return chips;
  }, [filters]);

  const clearAll = () => { setFilters({ ...EMPTY_FILTERS, query: filters.query }); setPage(1); };

  return (
    <div className="it-container py-8">
      <h1 className="font-heading text-3xl font-bold">Find your therapist</h1>
      <p className="mt-1 text-ink-muted">Browse {total.toLocaleString()} credential-reviewed professionals. Every filter updates results instantly.</p>

      <div className="mt-5">
        <SearchBar value={queryInput} onChange={setQueryInput} onSubmit={(v) => set({ query: v })} />
      </div>

      {interp && filters.query && (interp.concerns.length > 0 || interp.languages.length > 0 || interp.gender || interp.minExperience || interp.nri) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-lavender-200 bg-lavender-50 p-3 text-sm dark:border-lavender/20 dark:bg-lavender/10">
          <Sparkles className="h-4 w-4 text-forest-500" />
          <span className="text-ink-muted">Interpreted:</span>
          {interp.concerns.map((c) => <Badge key={c} tone="forest">{concernLabel(c)}</Badge>)}
          {interp.languages.map((l) => <Badge key={l} tone="sage">{languageLabel(l)}</Badge>)}
          {interp.gender && <Badge tone="lavender">{interp.gender}</Badge>}
          {interp.minExperience && <Badge tone="neutral">{interp.minExperience}+ yrs</Badge>}
          {interp.nri && <Badge tone="lavender">NRI</Badge>}
        </div>
      )}

      <div className="mt-6 flex gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-20 card p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-heading font-bold"><SlidersHorizontal className="h-4 w-4" /> Filters</h3>
              <button onClick={clearAll} className="text-xs text-ink-muted underline hover:text-ink">Clear all</button>
            </div>
            <FilterPanel filters={filters} set={set} />
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">{loading ? "Searching…" : `${total.toLocaleString()} therapists`}</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setSheetOpen(true)}><SlidersHorizontal className="h-4 w-4" /> Filters {activeChips.length > 0 && <Badge tone="forest">{activeChips.length}</Badge>}</Button>
              <div className="w-48"><Select value={sort} onChange={(e) => { setSort(e.target.value as SortKey); setPage(1); }}>{SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select></div>
              <div className="hidden overflow-hidden rounded-xl border border-[color:var(--border)] sm:flex">
                <button onClick={() => setView("grid")} className={cn("flex h-10 w-10 items-center justify-center", view === "grid" ? "bg-forest text-white" : "text-ink-muted")} aria-label="Grid view"><LayoutGrid className="h-4 w-4" /></button>
                <button onClick={() => setView("list")} className={cn("flex h-10 w-10 items-center justify-center", view === "list" ? "bg-forest text-white" : "text-ink-muted")} aria-label="List view"><List className="h-4 w-4" /></button>
              </div>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {activeChips.map((c, i) => <Chip key={i} onRemove={c.clear}>{c.label}</Chip>)}
              <button onClick={clearAll} className="inline-flex items-center gap-1 text-xs text-ink-muted underline hover:text-ink"><RotateCcw className="h-3 w-3" /> Clear all</button>
            </div>
          )}

          {loading ? (
            <div className={cn("grid gap-5", view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1")}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card p-5"><div className="flex flex-col items-center"><Skeleton className="h-20 w-20 rounded-full" /><Skeleton className="mt-3 h-4 w-32" /><Skeleton className="mt-2 h-3 w-24" /></div><Skeleton className="mt-4 h-3 w-full" /><Skeleton className="mt-2 h-3 w-3/4" /><Skeleton className="mt-4 h-9 w-full rounded-xl" /></div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState icon={SearchIcon} title="No therapists match those filters" description="Try widening your filters or clearing a few. Here are some suggestions to broaden your search." action={<Button onClick={clearAll}>Clear all filters</Button>} />
          ) : (
            <div className={cn("grid gap-5", view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1")}>
              {items.map((t) => <TherapistCard key={t.id} t={t} view={view} />)}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1.5">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
              {Array.from({ length: totalPages }).slice(Math.max(0, page - 3), page + 2).map((_, idx) => {
                const p = Math.max(0, page - 3) + idx + 1;
                return <button key={p} onClick={() => setPage(p)} className={cn("h-9 min-w-9 rounded-lg px-2 text-sm font-medium", p === page ? "bg-forest text-white" : "border border-[color:var(--border)] hover:border-forest/40")}>{p}</button>;
              })}
              <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      <Modal open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters">
        <FilterPanel filters={filters} set={set} />
        <div className="mt-4 flex gap-2">
          <Button variant="subtle" className="flex-1" onClick={clearAll}>Clear all</Button>
          <Button className="flex-1" onClick={() => setSheetOpen(false)}>Show {total} results</Button>
        </div>
      </Modal>
    </div>
  );
}
