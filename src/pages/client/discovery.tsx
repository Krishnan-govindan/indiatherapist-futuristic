import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles, Video, CalendarClock, Bookmark, Clock, ArrowRight, History, Compass,
  Languages as LangIcon, HeartHandshake, LifeBuoy, RefreshCw, Check, X, Star,
} from "lucide-react";
import { SearchBar } from "@/components/search";
import { TherapistCard, CredentialBadge } from "@/components/therapist";
import { Button, Badge, Card, EmptyState, Avatar, RatingStars, cn } from "@/components/ui";
import { CrisisBanner } from "@/components/common";
import { useStore } from "@/lib/store";
import { getTherapist, PUBLISHED_THERAPISTS } from "@/lib/mockData";
import { getMatches, type MatchResult } from "@/lib/services";
import { CONCERNS, LANGUAGES, concernLabel, languageLabel, countryByCode, CATEGORY_LABELS } from "@/lib/taxonomy";
import { formatMoney, formatDateInZone, formatTimeInZone, countdown } from "@/lib/utils";
export { Marketplace as Explore } from "@/pages/public/Marketplace";

function recommendFor(concerns: string[], langs: string[], n = 4) {
  return [...PUBLISHED_THERAPISTS]
    .filter((t) => t.acceptingNewClients)
    .map((t) => ({ t, s: concerns.filter((c) => t.concerns.includes(c)).length * 2 + langs.filter((l) => t.languages.includes(l)).length + t.rating / 5 }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.t);
}

export function Home() {
  const navigate = useNavigate();
  const { client, appointments, currency, timezone } = useStore();
  const [q, setQ] = useState("");
  const prefs = client.preferences;
  const tz = timezone;

  const mine = appointments.filter((a) => a.clientId === client.id);
  const upcoming = mine.filter((a) => a.status === "upcoming").sort((a, b) => +new Date(a.startISO) - +new Date(b.startISO));
  const next = upcoming[0];
  const recommended = useMemo(() => recommendFor(prefs?.concerns ?? ["anxiety"], prefs?.preferredLanguages ?? ["en"]), [prefs]);
  const recentlyViewed = client.recentlyViewedIds.map(getTherapist).filter(Boolean);
  const saved = client.savedTherapistIds.map(getTherapist).filter(Boolean);
  const completed = mine.filter((a) => a.status === "completed");

  const nextTherapist = next ? getTherapist(next.therapistId) : null;
  const cd = next ? countdown(next.startISO) : null;
  const joinable = next && new Date(next.startISO).getTime() - Date.now() < 15 * 60000;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold">Hello, {client.displayName} 👋</h1>
        <p className="mt-1 text-ink-muted">{upcoming.length > 0 ? "Here's what's coming up and some therapists for you." : "Let's find the right support for you today."}</p>
      </div>

      <SearchBar value={q} onChange={setQ} onSubmit={(v) => navigate(`/client/explore${v ? `?q=${encodeURIComponent(v)}` : ""}`)} />

      {/* Upcoming appointment */}
      {next && nextTherapist ? (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <Avatar src={nextTherapist.photoUrl} name={nextTherapist.displayName} size={64} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><Badge tone="info">Upcoming session</Badge>{cd && <span className="text-xs text-ink-muted">in {cd.label}</span>}</div>
              <p className="mt-1 font-heading text-lg font-bold">{nextTherapist.displayName}</p>
              <p className="text-sm text-ink-muted">{formatDateInZone(next.startISO, tz)} · {formatTimeInZone(next.startISO, tz)} · {next.durationMinutes} min {next.sessionType}</p>
            </div>
            <div className="flex gap-2">
              {joinable ? (
                <Button onClick={() => navigate(`/client/sessions/${next.id}/waiting-room`)}><Video className="h-4 w-4" /> Join session</Button>
              ) : (
                <Button variant="outline" onClick={() => navigate(`/client/sessions/${next.id}`)}>View details</Button>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <Card className="flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-heading text-lg font-bold">No upcoming sessions</p><p className="text-sm text-ink-muted">When you book, your next session shows up here with a join button.</p></div>
          <Button onClick={() => navigate("/client/explore")}>Find a therapist</Button>
        </Card>
      )}

      {/* Quick actions */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Sparkles, label: "Guided matching", to: "/client/matching", tone: "lavender" },
          { icon: Compass, label: "Explore therapists", to: "/client/explore", tone: "sage" },
          { icon: History, label: "Rebook previous", to: "/client/sessions", tone: "forest" },
        ].map((a) => (
          <button key={a.label} onClick={() => navigate(a.to)} className="flex items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-white p-4 text-left hover:border-forest/40 dark:bg-white/5">
            <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", a.tone === "lavender" ? "bg-lavender/20 text-forest-700" : a.tone === "sage" ? "bg-sage-200 text-forest-700" : "bg-forest/10 text-forest")}><a.icon className="h-5 w-5" /></span>
            <span className="font-medium">{a.label}</span>
            <ArrowRight className="ml-auto h-4 w-4 text-ink-faint" />
          </button>
        ))}
      </div>

      {/* Recommended */}
      <section>
        <div className="mb-4 flex items-center justify-between"><h2 className="font-heading text-xl font-bold">Recommended for you</h2><Link to="/client/explore" className="text-sm text-forest-600">See all</Link></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{recommended.map((t) => <TherapistCard key={t!.id} t={t!} />)}</div>
      </section>

      {/* Browse by concern */}
      <section>
        <h2 className="mb-4 font-heading text-xl font-bold">Browse by concern</h2>
        <div className="flex flex-wrap gap-2">{CONCERNS.slice(0, 12).map((c) => <button key={c.id} onClick={() => navigate(`/client/explore?concern=${c.id}`)} className="rounded-full border border-[color:var(--border)] bg-white px-3.5 py-1.5 text-sm hover:border-forest/40 dark:bg-white/5">{c.label}</button>)}</div>
      </section>

      {/* Browse by language */}
      <section>
        <h2 className="mb-4 font-heading text-xl font-bold">Browse by language</h2>
        <div className="flex flex-wrap gap-2">{LANGUAGES.map((l) => <button key={l.code} onClick={() => navigate(`/client/explore?lang=${l.code}`)} className="rounded-full border border-[color:var(--border)] bg-white px-3.5 py-1.5 text-sm hover:border-forest/40 dark:bg-white/5"><LangIcon className="mr-1.5 inline h-3.5 w-3.5 text-forest-400" />{l.label}</button>)}</div>
      </section>

      {/* Recently viewed + saved */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-heading text-lg font-bold">Recently viewed</h2>
          {recentlyViewed.length ? <div className="space-y-2">{recentlyViewed.slice(0, 3).map((t) => <MiniRow key={t!.id} id={t!.id} />)}</div> : <p className="text-sm text-ink-muted">Therapists you view will appear here.</p>}
        </section>
        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="font-heading text-lg font-bold">Saved</h2><Link to="/client/saved" className="text-sm text-forest-600">View all</Link></div>
          {saved.length ? <div className="space-y-2">{saved.slice(0, 3).map((t) => <MiniRow key={t!.id} id={t!.id} />)}</div> : <p className="text-sm text-ink-muted">Save therapists to compare later.</p>}
        </section>
      </div>

      {/* Session history preview */}
      {completed.length > 0 && (
        <section>
          <h2 className="mb-3 font-heading text-lg font-bold">Recent sessions</h2>
          <div className="space-y-2">
            {completed.slice(0, 2).map((a) => {
              const t = getTherapist(a.therapistId);
              return (
                <Card key={a.id} className="flex items-center gap-3 p-3">
                  <Avatar src={t?.photoUrl} name={t?.displayName ?? ""} size={40} />
                  <div className="flex-1"><p className="text-sm font-medium">{t?.displayName}</p><p className="text-xs text-ink-muted">{formatDateInZone(a.startISO, tz)} · completed</p></div>
                  <Button size="sm" variant="outline" onClick={() => navigate(`/client/booking?t=${a.therapistId}&type=${a.sessionType}&dur=${a.durationMinutes}`)}><RefreshCw className="h-3.5 w-3.5" /> Rebook</Button>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Resources + emergency */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/20 text-forest-700"><HeartHandshake className="h-5 w-5" /></span>
          <div className="flex-1"><p className="font-semibold">Resources & articles</p><p className="text-sm text-ink-muted">Reading to support your journey.</p></div>
          <Link to="/resources"><Button variant="outline" size="sm">Browse</Button></Link>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest/10 text-forest"><LifeBuoy className="h-5 w-5" /></span>
          <div className="flex-1"><p className="font-semibold">Need urgent help?</p><p className="text-sm text-ink-muted">Crisis resources, right away.</p></div>
          <Link to="/urgent-help"><Button variant="outline" size="sm">Open</Button></Link>
        </Card>
      </div>
    </div>
  );
}

function MiniRow({ id }: { id: string }) {
  const t = getTherapist(id);
  if (!t) return null;
  return (
    <Link to={`/therapists/${t.slug}`} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-2.5 hover:border-forest/40">
      <Avatar src={t.photoUrl} name={t.displayName} size={40} />
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{t.displayName}</p><p className="truncate text-xs text-ink-muted">{CATEGORY_LABELS[t.category]}</p></div>
      <ArrowRight className="h-4 w-4 text-ink-faint" />
    </Link>
  );
}

export function Saved() {
  const navigate = useNavigate();
  const { client } = useStore();
  const saved = client.savedTherapistIds.map(getTherapist).filter(Boolean);
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-1 font-heading text-2xl font-bold">Saved therapists</h1>
      <p className="mb-6 text-ink-muted">{saved.length} saved</p>
      {saved.length === 0 ? (
        <EmptyState icon={Bookmark} title="No saved therapists yet" description="Tap the bookmark on any therapist to save them here for later." action={<Button onClick={() => navigate("/client/explore")}>Explore therapists</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{saved.map((t) => <TherapistCard key={t!.id} t={t!} />)}</div>
      )}
    </div>
  );
}

export function Matching() {
  const navigate = useNavigate();
  const { client } = useStore();
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const prefs = client.preferences;

  useEffect(() => {
    if (!prefs) { navigate("/client/onboarding"); return; }
    setLoading(true);
    getMatches(prefs, 6).then((r) => { setMatches(r); setLoading(false); });
  }, [prefs]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold">Your matches</h1><p className="mt-1 text-ink-muted">A transparent suggestion based on your preferences — never a diagnosis.</p></div>
        <Button variant="outline" onClick={() => navigate("/client/onboarding")}><RefreshCw className="h-4 w-4" /> Refine</Button>
      </div>
      {prefs && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {prefs.concerns.map((c) => <Badge key={c} tone="sage">{concernLabel(c)}</Badge>)}
          {prefs.preferredLanguages.map((l) => <Badge key={l} tone="forest">{languageLabel(l)}</Badge>)}
          {prefs.wantsNriExperience && <Badge tone="lavender">NRI experience</Badge>}
        </div>
      )}
      <div className="mt-6 space-y-4">
        {loading ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />) : matches.map((m) => (
          <div key={m.therapist.id} className="relative">
            <div className="absolute -top-2 left-4 z-10"><Badge tone="forest">{m.scorePct}% match</Badge></div>
            <TherapistCard t={m.therapist} view="list" />
            {m.reasons.length > 0 && <div className="mt-1 flex flex-wrap gap-2 px-1 text-xs text-ink-muted">{m.reasons.map((r) => <span key={r}>· {r}</span>)}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Compare() {
  const navigate = useNavigate();
  const { comparison, toggleCompare, currency, timezone } = useStore();
  const therapists = comparison.map(getTherapist).filter(Boolean);
  const tz = timezone;

  if (therapists.length === 0) {
    return <EmptyState icon={Star} title="Nothing to compare yet" description="Select up to three therapists using the compare button on their cards." action={<Button onClick={() => navigate("/client/explore")}>Explore therapists</Button>} />;
  }

  const rows: { label: string; render: (t: NonNullable<ReturnType<typeof getTherapist>>) => React.ReactNode }[] = [
    { label: "Category", render: (t) => CATEGORY_LABELS[t.category] },
    { label: "Experience", render: (t) => `${t.yearsExperience} years` },
    { label: "Verified", render: (t) => (t.verified ? <CredentialBadge verified /> : "—") },
    { label: "Rating", render: (t) => (t.isNew ? <Badge tone="lavender">New</Badge> : <RatingStars value={t.rating} count={t.reviewCount} />) },
    { label: "Languages", render: (t) => t.languages.map(languageLabel).join(", ") },
    { label: "Specialties", render: (t) => <div className="flex flex-wrap gap-1">{t.concerns.slice(0, 4).map((c) => <Badge key={c} tone="sage">{concernLabel(c)}</Badge>)}</div> },
    { label: "NRI experience", render: (t) => (t.nriExperience ? <Check className="h-4 w-4 text-success" /> : <X className="h-4 w-4 text-ink-faint" />) },
    { label: "Couples", render: (t) => (t.couplesExperience ? <Check className="h-4 w-4 text-success" /> : <X className="h-4 w-4 text-ink-faint" />) },
    { label: "Earliest", render: (t) => `${formatDateInZone(t.nextAvailableISO, tz)}, ${formatTimeInZone(t.nextAvailableISO, tz)}` },
    { label: "From", render: (t) => <span className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">{formatMoney(Math.min(...t.pricing.map((p) => p.individualFeeUSD)), currency, { round: true })}</span> },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-1 font-heading text-2xl font-bold">Compare therapists</h1>
      <p className="mb-6 text-ink-muted">Side-by-side on the things that matter. Compare up to three.</p>
      <div className="scroll-area overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr>
              <th className="w-32" />
              {therapists.map((t) => (
                <th key={t!.id} className="p-3 align-top">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <Avatar src={t!.photoUrl} name={t!.displayName} size={64} />
                    <Link to={`/therapists/${t!.slug}`} className="font-heading text-sm font-bold hover:text-forest-600">{t!.displayName}</Link>
                    <button onClick={() => toggleCompare(t!.id)} className="text-xs text-ink-muted underline hover:text-danger">Remove</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-[color:var(--border)]">
                <td className="p-3 text-sm font-medium text-ink-muted">{r.label}</td>
                {therapists.map((t) => <td key={t!.id} className="p-3 text-center text-sm">{r.render(t!)}</td>)}
              </tr>
            ))}
            <tr className="border-t border-[color:var(--border)]">
              <td />
              {therapists.map((t) => <td key={t!.id} className="p-3 text-center"><Button size="sm" onClick={() => navigate(`/client/booking?t=${t!.id}`)}>Book</Button></td>)}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
