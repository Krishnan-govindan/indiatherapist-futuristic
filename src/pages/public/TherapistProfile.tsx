import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  BadgeCheck, Bookmark, BookmarkCheck, Globe2, Languages as LangIcon, GraduationCap,
  ShieldCheck, Clock, Flag, PlayCircle, Info, CalendarClock, Heart, ChevronDown, MapPin,
} from "lucide-react";
import { getTherapist } from "@/lib/mockData";
import { useStore } from "@/lib/store";
import { concernLabel, languageLabel, CATEGORY_LABELS, CATEGORY_SCOPE, countryByCode, COUNTRIES } from "@/lib/taxonomy";
import { formatMoney, formatDateInZone, formatTimeInZone, relativeTime } from "@/lib/utils";
import { isEligible } from "@/lib/services";
import { therapistReviewData } from "@/lib/reviews";
import { Avatar, Badge, Button, Card, RatingStars, Modal, ConfirmDialog, Select, cn } from "@/components/ui";
import { CredentialBadge } from "@/components/therapist";
import { CrisisBanner } from "@/components/common";

export function TherapistProfile() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const t = getTherapist(slug ?? "");
  const { client, toggleSaved, addRecentlyViewed, reviews, currency, country, timezone } = useStore();
  const [duration, setDuration] = useState<number>(60);
  const [sessionType, setSessionType] = useState<"individual" | "couples">("individual");
  const [badgeModal, setBadgeModal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [reviewFilter, setReviewFilter] = useState<"all" | "5" | "4" | "3" | "2" | "1" | "text">("all");
  const [reviewSort, setReviewSort] = useState<"recent" | "high" | "low">("recent");
  const [reviewsShown, setReviewsShown] = useState(5);

  useEffect(() => { if (t) addRecentlyViewed(t.id); }, [t?.id]);

  if (!t) {
    return (
      <div className="it-container py-20 text-center">
        <h1 className="font-heading text-2xl font-bold">Therapist not found</h1>
        <p className="mt-2 text-ink-muted">This profile may be unpublished or the link is incorrect.</p>
        <Link to="/therapists" className="mt-5 inline-block"><Button>Browse therapists</Button></Link>
      </div>
    );
  }

  const saved = client.savedTherapistIds.includes(t.id);
  const pricing = t.pricing.find((p) => p.duration === duration) ?? t.pricing[0];
  const fee = sessionType === "couples" ? pricing.couplesFeeUSD ?? pricing.individualFeeUSD : pricing.individualFeeUSD;
  const tz = timezone;
  const eligible = isEligible(t, country);

  const reviewData = useMemo(() => therapistReviewData(t, reviews), [t.id, reviews]);
  const filteredReviews = useMemo(() => {
    let cards = reviewData.cards;
    if (reviewFilter === "text") cards = cards.filter((r) => !!r.text);
    else if (reviewFilter !== "all") cards = cards.filter((r) => Math.round(r.overall) === Number(reviewFilter));
    const sorted = [...cards];
    if (reviewSort === "recent") sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    else if (reviewSort === "high") sorted.sort((a, b) => b.overall - a.overall);
    else sorted.sort((a, b) => a.overall - b.overall);
    return sorted;
  }, [reviewData, reviewFilter, reviewSort]);

  const book = () => navigate(`/client/booking?t=${t.id}&type=${sessionType}&dur=${duration}`);

  const FAQS = [
    { q: "What happens in the first session?", a: t.whatToExpect },
    { q: "Do you offer couples sessions?", a: t.couplesExperience ? "Yes, couples sessions are available. Both participants provide consent before any private information is shared." : "This therapist focuses on individual sessions." },
    { q: "What is your cancellation policy?", a: "Free cancellation or reschedule up to 24 hours before the session. Later changes may incur a fee per the platform cancellation policy." },
  ];

  return (
    <div>
      {/* Header */}
      <section className="surface-2 border-b border-[color:var(--border)]">
        <div className="it-container py-8">
          <Link to="/therapists" className="text-sm text-ink-muted hover:text-ink">← Back to search</Link>
          <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start">
            <Avatar src={t.photoUrl} name={t.displayName} size={128} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-3xl font-bold">{t.displayName}</h1>
                {t.verified && <CredentialBadge verified size="md" />}
              </div>
              <p className="mt-1 text-lg text-ink-muted">{CATEGORY_LABELS[t.category]} · {t.yearsExperience} years</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <RatingStars value={t.rating} count={t.reviewCount} showNew={t.isNew} size={16} />
                <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted"><Globe2 className="h-4 w-4" /> {t.completedSessions}+ sessions</span>
                <button onClick={() => setBadgeModal(true)} className="inline-flex items-center gap-1 text-sm text-forest-600 underline"><Info className="h-3.5 w-3.5" /> What does verified mean?</button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.nriExperience && <Badge tone="lavender">NRI experience</Badge>}
                {t.couplesExperience && <Badge tone="sage">Couples</Badge>}
                <Badge tone="neutral"><LangIcon className="h-3 w-3" /> {t.languages.map(languageLabel).join(", ")}</Badge>
              </div>
            </div>
            <div className="flex gap-2 md:flex-col">
              <button onClick={() => toggleSaved(t.id)} className={cn("flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium", saved ? "border-forest bg-forest text-white" : "border-[color:var(--border)] hover:border-forest/40")}>
                {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />} {saved ? "Saved" : "Save"}
              </button>
              <button onClick={() => setReportOpen(true)} className="flex h-11 items-center gap-2 rounded-xl border border-[color:var(--border)] px-4 text-sm text-ink-muted hover:border-danger/40 hover:text-danger"><Flag className="h-4 w-4" /> Report</button>
            </div>
          </div>
        </div>
      </section>

      <div className="it-container grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
        {/* Main content */}
        <div className="min-w-0 space-y-6">
          {!eligible && (
            <Card className="border-warning/30 bg-warning-soft/40 p-4">
              <p className="flex items-start gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-warning" /><span>Based on your selected location (<strong>{countryByCode(country)?.name}</strong>), this professional may not be eligible to provide this service. Eligibility depends on professional scope and jurisdiction. You can still view the profile; booking will suggest eligible alternatives.</span></p>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="font-heading text-xl font-bold">About</h2>
            <p className="mt-3 whitespace-pre-line text-ink-soft dark:text-sage-100">{t.bio}</p>
            <div className="mt-5 rounded-xl bg-sage-50 p-4 dark:bg-white/5">
              <p className="text-sm font-semibold text-forest-700 dark:text-sage-200">Therapy philosophy</p>
              <p className="mt-1 text-sm text-ink-muted">“{t.philosophy}”</p>
            </div>
          </Card>

          {t.introVideo && (
            <Card className="flex items-center gap-4 p-6">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest/10 text-forest"><PlayCircle className="h-7 w-7" /></span>
              <div><p className="font-semibold">Introduction video</p><p className="text-sm text-ink-muted">A short message from {t.displayName.split(" ")[0]} (demo placeholder).</p></div>
              <Button variant="outline" className="ml-auto">Play</Button>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="font-heading text-xl font-bold">What to expect</h2>
            <p className="mt-3 text-ink-soft dark:text-sage-100">{t.whatToExpect}</p>
          </Card>

          <div className="grid gap-6 sm:grid-cols-2">
            <Card className="p-6">
              <h3 className="flex items-center gap-2 font-heading font-bold"><Heart className="h-4 w-4 text-forest" /> Areas of expertise</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">{t.concerns.map((c) => <Badge key={c} tone="sage">{concernLabel(c)}</Badge>)}</div>
            </Card>
            <Card className="p-6">
              <h3 className="flex items-center gap-2 font-heading font-bold"><ShieldCheck className="h-4 w-4 text-forest" /> Therapy approaches</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">{t.approaches.map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}</div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="flex items-center gap-2 font-heading font-bold"><GraduationCap className="h-4 w-4 text-forest" /> Qualifications & registration</h3>
            <div className="mt-4 space-y-3">
              {t.qualifications.map((q, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl border border-[color:var(--border)] p-3">
                  <GraduationCap className="mt-0.5 h-4 w-4 text-ink-muted" />
                  <div><p className="text-sm font-medium">{q.degree}</p><p className="text-xs text-ink-muted">{q.institution} · {q.year}</p></div>
                </div>
              ))}
              {t.registrations.map((r, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-3">
                  <BadgeCheck className={cn("h-4 w-4", r.verified ? "text-forest" : "text-ink-faint")} />
                  <div className="flex-1"><p className="text-sm font-medium">{r.authority}</p><p className="text-xs text-ink-muted">Registration number verified privately — not shown publicly</p></div>
                  {r.verified && <Badge tone="success">Verified</Badge>}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-muted">We display approved public credential summaries only. Private certificates, ID documents, phone numbers and addresses are never shown.</p>
          </Card>

          <Card className="p-6">
            <h3 className="font-heading font-bold">Client populations served</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">{t.clientPopulations.map((p) => <Badge key={p} tone="neutral">{p}</Badge>)}</div>
            <p className="mt-4 text-sm text-ink-muted">{CATEGORY_SCOPE[t.category]}</p>
          </Card>

          {/* Reviews */}
          <Card className="p-6" id="reviews">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold">Verified-session reviews</h2>
              <RatingStars value={reviewData.average} count={reviewData.count} showNew={t.isNew} />
            </div>

            {t.isNew || reviewData.count === 0 ? (
              <p className="mt-4 rounded-lg bg-sage-50 p-3 text-sm text-ink-muted dark:bg-white/5">
                {t.isNew ? "This therapist is new to India Therapist and doesn't have reviews yet." : "Reviews from verified sessions will appear here once published."}
              </p>
            ) : (
              <>
                {/* Summary: average + distribution */}
                <div className="mt-5 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
                  <div className="text-center sm:pr-5 sm:border-r sm:border-[color:var(--border)]">
                    <p className="font-heading text-4xl font-bold text-forest-700 dark:text-sage-100">{reviewData.average.toFixed(1)}</p>
                    <RatingStars value={reviewData.average} size={14} />
                    <p className="mt-1 text-xs text-ink-muted">{reviewData.count} verified reviews</p>
                  </div>
                  <div className="space-y-1.5">
                    {([5, 4, 3, 2, 1] as const).map((s) => {
                      const n = reviewData.distribution[s];
                      const pct = reviewData.count ? Math.round((n / reviewData.count) * 100) : 0;
                      return (
                        <button key={s} onClick={() => { setReviewFilter(String(s) as any); setReviewsShown(5); }} className="flex w-full items-center gap-2 text-left">
                          <span className="w-6 shrink-0 text-xs text-ink-muted">{s}★</span>
                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10"><span className="block h-full rounded-full bg-warning" style={{ width: `${pct}%` }} /></span>
                          <span className="w-8 shrink-0 text-right text-xs text-ink-muted">{n}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter / sort */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {([["all", "All"], ["5", "5★"], ["4", "4★"], ["3", "3★"], ["2", "2★"], ["1", "1★"], ["text", "With comments"]] as const).map(([v, label]) => (
                      <button key={v} onClick={() => { setReviewFilter(v); setReviewsShown(5); }} className={cn("rounded-lg border px-2.5 py-1 text-xs font-medium", reviewFilter === v ? "border-forest bg-forest text-white" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40")}>{label}</button>
                    ))}
                  </div>
                  <div className="ml-auto w-40"><Select value={reviewSort} onChange={(e) => setReviewSort(e.target.value as any)} className="h-9 py-1.5 text-xs"><option value="recent">Most recent</option><option value="high">Highest rating</option><option value="low">Lowest rating</option></Select></div>
                </div>

                {/* Cards */}
                {filteredReviews.length === 0 ? (
                  <p className="mt-4 rounded-lg bg-sage-50 p-3 text-sm text-ink-muted dark:bg-white/5">No reviews match this filter yet.</p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {filteredReviews.slice(0, reviewsShown).map((r) => (
                      <div key={r.id} className="border-b border-[color:var(--border)] pb-4 last:border-0">
                        <div className="flex items-center justify-between gap-2">
                          <RatingStars value={r.overall} size={13} />
                          <span className="inline-flex items-center gap-1 text-xs text-ink-muted"><BadgeCheck className="h-3.5 w-3.5 text-forest" /> Verified session</span>
                        </div>
                        {r.text && <p className="mt-2 text-sm text-ink-soft dark:text-sage-100">“{r.text}”</p>}
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                          <span>{r.anonymous ? "Anonymous client" : "Verified client"}</span>
                          <span aria-hidden>·</span>
                          <span>{relativeTime(r.createdAt)}</span>
                          {r.serviceTag && (<><span aria-hidden>·</span><span>{r.serviceTag}</span></>)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {filteredReviews.length > reviewsShown && (
                  <button onClick={() => setReviewsShown((n) => n + 10)} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-forest-600 hover:underline">
                    Load more reviews <ChevronDown className="h-4 w-4" />
                  </button>
                )}
                {reviewData.sampled && filteredReviews.length <= reviewsShown && (
                  <p className="mt-3 text-xs text-ink-faint">Showing a representative sample of {reviewData.count} verified reviews.</p>
                )}
              </>
            )}
            <p className="mt-4 rounded-lg bg-sage-50 p-3 text-xs text-ink-muted dark:bg-white/5">Reviews are context, not proof of clinical suitability. Reviewer identities are never revealed and therapists cannot confirm a therapeutic relationship.</p>
          </Card>

          {/* FAQ */}
          <Card className="p-6">
            <h2 className="font-heading text-xl font-bold">Frequently asked questions</h2>
            <div className="mt-4 space-y-2">
              {FAQS.map((f, i) => (
                <div key={i} className="rounded-xl border border-[color:var(--border)]">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-medium">
                    {f.q}<ChevronDown className={cn("h-4 w-4 transition-transform", openFaq === i && "rotate-180")} />
                  </button>
                  {openFaq === i && <p className="px-4 pb-4 text-sm text-ink-muted">{f.a}</p>}
                </div>
              ))}
            </div>
          </Card>

          <CrisisBanner />
        </div>

        {/* Sticky booking panel */}
        <div className="lg:relative">
          <div className="lg:sticky lg:top-20">
            <Card className="p-5">
              <p className="text-sm text-ink-muted">Session fee</p>
              <p className="font-heading text-3xl font-bold text-forest-700 dark:text-sage-100">{formatMoney(fee, currency, { round: true })}</p>
              <p className="text-xs text-ink-muted">for a {duration}-minute {sessionType} session</p>

              <div className="mt-4">
                <p className="mb-1.5 text-sm font-medium">Session type</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button onClick={() => setSessionType("individual")} className={cn("rounded-lg border px-2 py-2 text-sm font-medium", sessionType === "individual" ? "border-forest bg-forest text-white" : "border-[color:var(--border)]")}>Individual</button>
                  <button disabled={!t.couplesExperience} onClick={() => setSessionType("couples")} className={cn("rounded-lg border px-2 py-2 text-sm font-medium disabled:opacity-40", sessionType === "couples" ? "border-forest bg-forest text-white" : "border-[color:var(--border)]")}>Couples</button>
                </div>
              </div>

              <div className="mt-3">
                <p className="mb-1.5 text-sm font-medium">Duration</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {t.pricing.map((p) => (
                    <button key={p.duration} onClick={() => setDuration(p.duration)} className={cn("rounded-lg border px-1 py-2 text-xs font-medium", duration === p.duration ? "border-forest bg-forest text-white" : "border-[color:var(--border)]")}>{p.duration}m</button>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-sage-50 p-3 dark:bg-white/5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-forest-700 dark:text-sage-200"><CalendarClock className="h-3.5 w-3.5" /> Earliest availability</p>
                <p className="mt-1 text-sm font-semibold">{formatDateInZone(t.nextAvailableISO, tz)} · {formatTimeInZone(t.nextAvailableISO, tz)}</p>
                <p className="text-[11px] text-ink-muted">Shown in your timezone ({tz.split("/")[1]?.replace("_", " ")})</p>
              </div>

              <Button className="mt-4 w-full" size="lg" onClick={book} disabled={!t.acceptingNewClients}>
                {t.acceptingNewClients ? "Book a session" : "Not accepting new clients"}
              </Button>
              <p className="mt-2 text-center text-xs text-ink-muted">Free cancellation up to 24h before · Secure video</p>
            </Card>

            <Card className="mt-4 p-4">
              <p className="text-sm font-semibold">Serves clients in</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COUNTRIES.filter((c) => t.eligibility.find((e) => e.countryCode === c.code)?.eligible).slice(0, 8).map((c) => (
                  <span key={c.code} className="text-sm" title={c.name}>{c.flag}</span>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink-muted">Eligibility varies by professional scope and jurisdiction.</p>
            </Card>
          </div>
        </div>
      </div>

      {/* Mobile persistent CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[color:var(--border)] bg-[color:var(--surface)]/95 p-3 backdrop-blur lg:hidden">
        <div><p className="font-heading text-lg font-bold">{formatMoney(fee, currency, { round: true })}</p><p className="text-[11px] text-ink-muted">{duration}m {sessionType}</p></div>
        <Button className="flex-1" onClick={book} disabled={!t.acceptingNewClients}>Book a session</Button>
      </div>

      <Modal open={badgeModal} onClose={() => setBadgeModal(false)} title="What the verified badge means">
        <div className="space-y-3 text-sm text-ink-muted">
          <p>The verified badge means this therapist completed our (demonstration) credential review: identity, qualifications and professional registration were checked before listing.</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>AI extraction assists review but is not proof a qualification is authentic.</li>
            <li>A certificate upload does not establish current professional registration.</li>
            <li>An AI confidence score cannot establish legal authorization to practice.</li>
            <li>Final approval requires human verification and authoritative checks.</li>
          </ul>
        </div>
      </Modal>

      <ConfirmDialog open={reportOpen} onClose={() => setReportOpen(false)} onConfirm={() => useStore.getState().pushToast({ title: "Report submitted", description: "Our safety team will review this profile.", variant: "success" })} title="Report this profile" description="Let us know if something here seems inaccurate or inappropriate. Reports go to our restricted safety team." reasonPrompt="Reason for report" confirmLabel="Submit report" />
    </div>
  );
}
