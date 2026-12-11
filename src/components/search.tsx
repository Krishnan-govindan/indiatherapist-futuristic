import { useEffect, useRef, useState } from "react";
import { Search, Sparkles, X, Languages as LangIcon, HeartHandshake, User } from "lucide-react";
import { autocomplete, type AutocompleteItem } from "@/lib/services";
import { Button, cn } from "./ui";

const ICONS = { concern: HeartHandshake, language: LangIcon, name: User, suggestion: Sparkles };

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search by concern, name, language or specialization…",
  size = "md",
  autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  placeholder?: string;
  size?: "md" | "lg";
  autoFocus?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AutocompleteItem[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setItems(autocomplete(value));
  }, [value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative w-full">
      <form
        onSubmit={(e) => { e.preventDefault(); onSubmit(value); setOpen(false); }}
        className={cn("flex items-center gap-2 rounded-2xl border border-[color:var(--border)] bg-white shadow-soft dark:bg-white/5", size === "lg" ? "p-2 pl-4" : "p-1.5 pl-3.5")}
      >
        <Search className="h-5 w-5 shrink-0 text-ink-muted" />
        <input
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => { onChange(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className={cn("min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-faint focus:outline-none dark:text-sage-50", size === "lg" ? "text-base" : "text-sm")}
          aria-label="Search therapists"
        />
        {value && (
          <button type="button" onClick={() => { onChange(""); setOpen(false); }} className="rounded-lg p-1 text-ink-muted hover:bg-ink/5" aria-label="Clear">
            <X className="h-4 w-4" />
          </button>
        )}
        <Button type="submit" size={size === "lg" ? "md" : "sm"}>Search</Button>
      </form>

      {open && (items.length > 0 || value.length > 1) && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-[color:var(--border)] bg-white shadow-lift dark:bg-[#122623]">
          {value.length > 1 && (
            <div className="border-b border-[color:var(--border)] bg-sage-50 px-4 py-2 text-xs text-ink-muted dark:bg-white/5">
              <Sparkles className="mr-1 inline h-3.5 w-3.5 text-forest-400" />
              We interpret natural language like <em>"Tamil speaking therapist for anxiety"</em> (simulated, on-device).
            </div>
          )}
          {items.map((it, i) => {
            const Icon = ICONS[it.type];
            return (
              <button
                key={i}
                onClick={() => { onChange(it.value); onSubmit(it.value); setOpen(false); }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-sage-50 dark:hover:bg-white/5"
              >
                <Icon className="h-4 w-4 text-forest-400" />
                <span>{it.label}</span>
                <span className="ml-auto text-xs capitalize text-ink-faint">{it.type}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
