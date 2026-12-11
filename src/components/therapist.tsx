import { Link, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  GitCompare,
  Globe,
  Languages as LangIcon,
  X,
} from "lucide-react";
import type { TherapistPublicProfile } from "@/lib/types";
import { useStore } from "@/lib/store";
import { concernLabel, languageLabel, countryByCode, CATEGORY_LABELS } from "@/lib/taxonomy";
import { formatMoney, formatDateInZone, formatTimeInZone } from "@/lib/utils";
import { Avatar, Badge, Button, RatingStars, Tooltip, cn } from "./ui";

function displayTz(country: string): string {
  return countryByCode(country)?.timezone ?? "Asia/Kolkata";
}

export function CredentialBadge({ verified, size = "sm" }: { verified: boolean; size?: "sm" | "md" }) {
  if (!verified) return null;
  return (
    <Tooltip label="Credentials verified by India Therapist (demo)">
      <span className={cn("inline-flex items-center gap-1 rounded-full bg-forest/10 font-medium text-forest-700 dark:bg-forest/20 dark:text-sage-200", size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm")}>
        <BadgeCheck className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        Verified
      </span>
    </Tooltip>
  );
}

export function TherapistCard({ t, view = "grid" }: { t: TherapistPublicProfile; view?: "grid" | "list" }) {
  const navigate = useNavigate();
  const { client, toggleSaved, comparison, toggleCompare, currency, country } = useStore();
  const saved = client.savedTherapistIds.includes(t.id);
  const comparing = comparison.includes(t.id);
  const tz = displayTz(country);
  const startPrice = Math.min(...t.pricing.map((p) => p.individualFeeUSD));
  const topConcerns = t.concerns.slice(0, 3);

  const SaveBtn = (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSaved(t.id); }}
      className={cn("flex h-9 w-9 items-center justify-center rounded-full border transition-colors", saved ? "border-forest bg-forest text-white" : "border-[color:var(--border)] bg-white/90 text-ink-muted hover:border-forest/40 dark:bg-white/5")}
      aria-label={saved ? "Remove from saved" : "Save therapist"}
    >
      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
    </button>
  );

  if (view === "list") {
    return (
      <div className="card flex flex-col gap-4 p-4 transition-shadow hover:shadow-card sm:flex-row">
        <Link to={`/therapists/${t.slug}`} className="shrink-0">
          <Avatar src={t.photoUrl} name={t.displayName} size={88} className="mx-auto" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Link to={`/therapists/${t.slug}`} className="font-heading text-lg font-bold hover:text-forest-600">{t.displayName}</Link>
              <p className="text-sm text-ink-muted">{CATEGORY_LABELS[t.category]} · {t.yearsExperience} yrs</p>
            </div>
            {SaveBtn}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {t.verified && <CredentialBadge verified />}
            <RatingStars value={t.rating} count={t.reviewCount} showNew={t.isNew} />
            {t.nriExperience && <Badge tone="lavender">NRI experience</Badge>}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1"><LangIcon className="h-3.5 w-3.5" />{t.languages.map(languageLabel).slice(0, 4).join(", ")}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {topConcerns.map((c) => <Badge key={c} tone="sage">{concernLabel(c)}</Badge>)}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-stretch justify-between gap-2 border-t pt-3 sm:w-48 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <div>
            <p className="text-xs text-ink-muted">From</p>
            <p className="font-heading text-xl font-bold text-forest-700 dark:text-sage-100">{formatMoney(startPrice, currency, { round: true })}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted"><CalendarClock className="h-3.5 w-3.5" />{formatDateInZone(t.nextAvailableISO, tz)}, {formatTimeInZone(t.nextAvailableISO, tz)}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Button size="sm" onClick={() => navigate(`/therapists/${t.slug}`)}>View profile</Button>
            <div className="flex gap-1.5">
              <Button size="sm" variant="outline" className="flex-1" onClick={() => navigate(`/client/booking?t=${t.id}`)}>Book</Button>
              <Tooltip label="Compare">
                <button onClick={() => toggleCompare(t.id)} className={cn("flex h-9 w-9 items-center justify-center rounded-xl border", comparing ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")} aria-label="Compare">
                  <GitCompare className="h-4 w-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-card">
      <div className="relative bg-gradient-to-b from-sage-50 to-white p-5 pb-0 dark:from-forest/10 dark:to-transparent">
        <div className="absolute right-3 top-3">{SaveBtn}</div>
        <Link to={`/therapists/${t.slug}`} className="flex flex-col items-center text-center">
          <Avatar src={t.photoUrl} name={t.displayName} size={84} />
          <h3 className="mt-3 font-heading text-base font-bold leading-tight group-hover:text-forest-600">{t.displayName}</h3>
          <p className="text-xs text-ink-muted">{CATEGORY_LABELS[t.category]}</p>
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          {t.verified && <CredentialBadge verified />}
          {t.nriExperience && <Badge tone="lavender">NRI</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-3">
        <div className="flex items-center justify-center">
          <RatingStars value={t.rating} count={t.reviewCount} showNew={t.isNew} />
        </div>
        <div className="mt-3 space-y-1.5 text-xs text-ink-muted">
          <p className="flex items-center gap-1.5"><LangIcon className="h-3.5 w-3.5 shrink-0" /><span className="line-clamp-1">{t.languages.map(languageLabel).join(", ")}</span></p>
          <p className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 shrink-0" />{t.yearsExperience} yrs · {t.completedSessions}+ sessions</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {topConcerns.map((c) => <Badge key={c} tone="sage">{concernLabel(c)}</Badge>)}
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-[11px] text-ink-muted">From</p>
              <p className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">{formatMoney(startPrice, currency, { round: true })}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-ink-muted">Earliest</p>
              <p className="text-xs font-medium">{formatDateInZone(t.nextAvailableISO, tz)}</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <Button size="sm" className="flex-1" onClick={() => navigate(`/client/booking?t=${t.id}`)}>Book session</Button>
            <Tooltip label="Compare">
              <button onClick={() => toggleCompare(t.id)} className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border", comparing ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")} aria-label="Compare">
                <GitCompare className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CompareBar() {
  const navigate = useNavigate();
  const { comparison, toggleCompare, clearCompare } = useStore();
  if (comparison.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[55] border-t border-[color:var(--border)] bg-white/95 p-3 shadow-lift backdrop-blur dark:bg-[#122623]/95">
      <div className="it-container flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <GitCompare className="h-4 w-4 text-forest" />
          <span className="font-medium">{comparison.length} selected</span>
          <span className="text-ink-muted">(up to 3)</span>
          <button onClick={clearCompare} className="ml-2 text-xs text-ink-muted underline hover:text-ink">Clear</button>
        </div>
        <Button size="sm" onClick={() => navigate("/client/compare")}>Compare therapists</Button>
      </div>
    </div>
  );
}
