import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Clock, CreditCard, Smartphone, Check, AlertTriangle,
  ShieldCheck, Loader2, CheckCircle2, XCircle, RefreshCw, Download, CalendarPlus, Flame, LifeBuoy, Globe2,
} from "lucide-react";
import { Button, Card, Field, Input, Textarea, StepProgress, RadioGroup, cn } from "@/components/ui";
import { getTherapist } from "@/lib/mockData";
import { useStore, ACTIVE_THERAPIST_ID } from "@/lib/store";
import { getSlots, nextAvailableDates, simulatePayment, isEligible, eligibleAlternatives } from "@/lib/services";
import { formatMoney, formatDateInZone, formatTimeInZone, formatDateTimeInZone, localCalendarDate, groupSlotsByLocalDate, tzAbbrev } from "@/lib/utils";
import { countryByCode } from "@/lib/taxonomy";
import { timezoneLabel } from "@/lib/timezones";
import { TimezoneSelect } from "@/components/region";
import type { AppointmentSlot } from "@/lib/types";
import { TherapistCard } from "@/components/therapist";

const BOOKING_STEPS = ["Session", "Date & time", "Intake", "Review"];

export function Booking() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { startBooking, bookingDraft, client, currency, country, timezone, setTimezone, pushToast, appointments, therapistAvailability } = useStore();
  const therapistId = params.get("t") ?? bookingDraft?.therapistId ?? "";
  const t = getTherapist(therapistId);

  const [step, setStep] = useState(0);
  const [sessionType, setSessionType] = useState<"individual" | "couples">((params.get("type") as any) || "individual");
  const [duration, setDuration] = useState<30 | 45 | 60 | 90>((Number(params.get("dur")) as any) || 60);
  const [selectedDateKey, setSelectedDateKey] = useState("");
  const [allSlots, setAllSlots] = useState<AppointmentSlot[]>([]);
  const [slotLoading, setSlotLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [conflicted, setConflicted] = useState<Set<string>>(new Set());
  const [intake, setIntake] = useState({ focus: "", first: "no", danger: "no" });
  const [showTz, setShowTz] = useState(false);

  // Therapist-local calendar dates we pull availability for.
  const therapistDates = useMemo(() => (t ? nextAvailableDates(t.id, 16) : []), [t?.id]);
  // Already-reserved instants for this therapist (prevents double-booking, spec §10).
  const booked = useMemo(
    () => appointments.filter((a) => a.therapistId === therapistId && a.status === "upcoming").map((a) => a.startISO),
    [appointments, therapistId]
  );
  const tz = timezone;
  const eligible = t ? isEligible(t, country) : true;

  useEffect(() => {
    if (!t || !therapistDates.length) return;
    setSlotLoading(true);
    const override = t.id === ACTIVE_THERAPIST_ID ? therapistAvailability : undefined;
    Promise.all(therapistDates.map((d) => getSlots(t.id, d, duration, booked, override)))
      .then((arr) => { setAllSlots(arr.flat()); setSlotLoading(false); });
  }, [t?.id, duration, therapistDates, therapistAvailability, booked.length]);

  // Group every slot by the CLIENT's local calendar date (spec §3.7, §3.10).
  const groups = useMemo(() => groupSlotsByLocalDate(allSlots, tz), [allSlots, tz]);

  // Keep a valid selected date; preserve the chosen instant across tz changes (spec §3.9).
  useEffect(() => {
    if (!groups.length) { setSelectedDateKey(""); return; }
    if (selectedSlot) {
      const k = localCalendarDate(selectedSlot, tz);
      if (groups.some((g) => g.dateKey === k)) { setSelectedDateKey(k); return; }
    }
    if (!groups.some((g) => g.dateKey === selectedDateKey)) setSelectedDateKey(groups[0].dateKey);
  }, [groups, tz]);

  if (!t) return <div className="mx-auto max-w-xl py-16 text-center"><p className="text-ink-muted">Select a therapist to begin booking.</p><Link to="/client/explore" className="mt-4 inline-block"><Button>Explore therapists</Button></Link></div>;

  const pricing = t.pricing.find((p) => p.duration === duration) ?? t.pricing[0];
  const feeUSD = sessionType === "couples" ? pricing.couplesFeeUSD ?? pricing.individualFeeUSD : pricing.individualFeeUSD;
  const taxUSD = Math.round(feeUSD * 0.05 * 100) / 100;
  const totalUSD = feeUSD + taxUSD;
  const isHighDemand = (iso: string) => new Date(iso).getUTCHours() % 4 === 0;
  const currentGroup = groups.find((g) => g.dateKey === selectedDateKey);

  const proceedFromTime = () => {
    if (isHighDemand(selectedSlot) && !conflicted.has(selectedSlot)) {
      setConflicted((prev) => new Set(prev).add(selectedSlot));
      setSelectedSlot("");
      pushToast({ title: "That slot was just taken", description: "Someone booked it moments ago. Please pick another time — your other details are saved.", variant: "warning" });
      return;
    }
    setStep(2);
  };

  const toCheckout = () => {
    // Carry the service-specific fee into the draft so checkout and the payment
    // record stay consistent (spec §10, §15).
    startBooking({ therapistId: t.id, sessionType, durationMinutes: duration, dateISO: selectedDateKey, startISO: selectedSlot, intake, feeUSD });
    navigate("/client/checkout");
  };

  if (intake.danger === "yes") {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="border-lavender-200 bg-lavender-50 p-7 text-center dark:border-lavender/20 dark:bg-lavender/10">
          <LifeBuoy className="mx-auto h-12 w-12 text-forest" />
          <h1 className="mt-3 font-heading text-2xl font-bold">Your safety comes first</h1>
          <p className="mt-2 text-ink-soft dark:text-sage-100">It sounds like you may need support right now. India Therapist isn't an emergency service, but help is available immediately.</p>
          <div className="mt-5 flex flex-col gap-2">
            <Link to="/urgent-help"><Button className="w-full" size="lg">Get urgent help now</Button></Link>
            <button onClick={() => setIntake({ ...intake, danger: "no" })} className="text-sm text-ink-muted underline">Return to booking</button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to={`/therapists/${t.slug}`} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back to profile</Link>
      <h1 className="mt-3 font-heading text-2xl font-bold">Book a session with {t.displayName}</h1>
      <div className="mt-5"><StepProgress steps={BOOKING_STEPS} current={step} /></div>

      {!eligible && (
        <Card className="mt-5 border-warning/30 bg-warning-soft/40 p-4">
          <p className="flex items-start gap-2 text-sm"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" /><span>This professional may not be eligible to provide this service in <strong>{countryByCode(country)?.name}</strong>. Booking is limited. Here are eligible alternatives:</span></p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">{eligibleAlternatives(country, undefined, 2).map((alt) => <TherapistCard key={alt.id} t={alt} view="list" />)}</div>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {step === 0 && (
            <Card className="p-6">
              <h2 className="font-heading text-lg font-bold">Session type & duration</h2>
              <p className="mt-1 text-sm text-ink-muted">Choose how you'd like to meet.</p>
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">Session type</p>
                <RadioGroup columns={2} value={sessionType} onChange={(v) => setSessionType(v as any)} options={[{ value: "individual", label: "Individual", hint: "Just you" }, ...(t.couplesExperience ? [{ value: "couples" as const, label: "Couples", hint: "You and a partner" }] : [])]} />
              </div>
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium">Duration & price</p>
                <div className="grid grid-cols-4 gap-2">{t.pricing.map((p) => {
                  const f = sessionType === "couples" ? p.couplesFeeUSD ?? p.individualFeeUSD : p.individualFeeUSD;
                  return <button key={p.duration} onClick={() => setDuration(p.duration)} className={cn("rounded-xl border px-2 py-3 text-center", duration === p.duration ? "border-forest bg-forest text-white" : "border-[color:var(--border)]")}><div className="text-sm font-medium">{p.duration} min</div><div className={cn("text-xs", duration === p.duration ? "text-white/80" : "text-ink-muted")}>{formatMoney(f, currency, { round: true })}</div></button>;
                })}</div>
              </div>
              {sessionType === "couples" && <p className="mt-4 rounded-xl bg-sage-50 p-3 text-xs text-ink-muted dark:bg-white/5">For couples sessions you can invite a participant after booking. Private information is only shared with separate consent.</p>}
              <div className="mt-6 flex justify-end"><Button onClick={() => setStep(1)}>Continue <ArrowRight className="h-4 w-4" /></Button></div>
            </Card>
          )}

          {step === 1 && (
            <Card className="p-6">
              <h2 className="font-heading text-lg font-bold">Pick a date & time</h2>
              {/* Timezone banner + change action (spec §3.9) */}
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-sage-50 px-3 py-2 text-sm dark:bg-white/5">
                <Globe2 className="h-4 w-4 shrink-0 text-forest" />
                <span className="text-ink-soft dark:text-sage-100">All times are shown in your selected timezone — <strong>{timezoneLabel(tz)}</strong>.</span>
                <button onClick={() => setShowTz((s) => !s)} className="font-medium text-forest-600 hover:underline">Change timezone</button>
              </div>
              {showTz && <div className="mt-2 max-w-sm"><TimezoneSelect value={tz} onChange={(z) => { setTimezone(z, true); setShowTz(false); }} /></div>}
              <p className="mt-2 text-xs text-ink-muted">The therapist practises in {timezoneLabel(t.timezone)}.</p>

              <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {groups.map((g) => {
                  const d = new Date(g.dateKey + "T12:00:00");
                  return (
                    <button key={g.dateKey} onClick={() => setSelectedDateKey(g.dateKey)} className={cn("shrink-0 rounded-xl border px-3 py-2 text-center text-sm", selectedDateKey === g.dateKey ? "border-forest bg-forest text-white" : "border-[color:var(--border)] hover:border-forest/40")}>
                      <div className="text-xs opacity-80">{d.toLocaleDateString(undefined, { weekday: "short" })}</div>
                      <div className="font-semibold">{d.toLocaleDateString(undefined, { day: "numeric", month: "short" })}</div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5">
                {slotLoading ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-11 rounded-xl" />)}</div>
                ) : !currentGroup || currentGroup.slots.filter((s) => s.available && !conflicted.has(s.startISO)).length === 0 ? (
                  <p className="rounded-xl bg-sage-50 p-4 text-sm text-ink-muted dark:bg-white/5">No available times on this day. Try another date.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {currentGroup.slots.filter((s) => !conflicted.has(s.startISO)).map((s) => (
                      <button key={s.startISO} disabled={!s.available} onClick={() => setSelectedSlot(s.startISO)} className={cn("relative rounded-xl border px-2 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35", selectedSlot === s.startISO ? "border-forest bg-forest text-white" : "border-[color:var(--border)] hover:border-forest/40")}>
                        {formatTimeInZone(s.startISO, tz)}
                        {s.available && isHighDemand(s.startISO) && <Flame className="absolute -right-1 -top-1 h-3.5 w-3.5 text-warning" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-6 flex justify-between"><Button variant="ghost" onClick={() => setStep(0)}><ArrowLeft className="h-4 w-4" /> Back</Button><Button disabled={!selectedSlot} onClick={proceedFromTime}>Continue <ArrowRight className="h-4 w-4" /></Button></div>
            </Card>
          )}

          {step === 2 && (
            <Card className="p-6">
              <h2 className="font-heading text-lg font-bold">A little context (optional)</h2>
              <p className="mt-1 text-sm text-ink-muted">Share only what you're comfortable with. You can skip this entirely.</p>
              <div className="mt-4 space-y-4">
                <Field label="What would you like to focus on?" hint="Optional — a sentence is plenty."><Textarea value={intake.focus} onChange={(e) => setIntake({ ...intake, focus: e.target.value })} placeholder="e.g., Managing stress at work" /></Field>
                <Field label="Is this your first time in therapy?"><RadioGroup columns={2} value={intake.first} onChange={(v) => setIntake({ ...intake, first: v })} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} /></Field>
                <Field label="Are you in immediate danger or crisis right now?"><RadioGroup columns={2} value={intake.danger} onChange={(v) => setIntake({ ...intake, danger: v })} options={[{ value: "no", label: "No" }, { value: "yes", label: "Yes, I need help now" }]} /></Field>
              </div>
              <div className="mt-6 flex justify-between"><Button variant="ghost" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4" /> Back</Button><div className="flex gap-2"><Button variant="subtle" onClick={() => setStep(3)}>Skip</Button><Button onClick={() => setStep(3)}>Review <ArrowRight className="h-4 w-4" /></Button></div></div>
            </Card>
          )}

          {step === 3 && (
            <Card className="p-6">
              <h2 className="font-heading text-lg font-bold">Review your booking</h2>
              <div className="mt-4 space-y-3 text-sm">
                <Row label="Session">{duration}-minute {sessionType} session (video)</Row>
                <Row label="When">{formatDateTimeInZone(selectedSlot, tz)}</Row>
                <Row label="Your timezone">{timezoneLabel(tz)}</Row>
                <Row label="Therapist's local time">{formatTimeInZone(selectedSlot, t.timezone)} ({tzAbbrev(t.timezone)})</Row>
                <Row label="Ends">{formatTimeInZone(new Date(new Date(selectedSlot).getTime() + duration * 60000).toISOString(), tz)}</Row>
                {intake.focus && <Row label="Focus">{intake.focus}</Row>}
              </div>
              <div className="mt-4 rounded-xl bg-sage-50 p-4 text-xs text-ink-muted dark:bg-white/5">
                <p className="flex items-center gap-1.5 font-medium text-forest-700 dark:text-sage-200"><ShieldCheck className="h-3.5 w-3.5" /> Cancellation policy</p>
                Free cancellation or reschedule up to 24 hours before. <Link to="/cancellation-policy" className="underline">Read policy</Link>.
              </div>
              <div className="mt-6 flex justify-between"><Button variant="ghost" onClick={() => setStep(2)}><ArrowLeft className="h-4 w-4" /> Back</Button><Button size="lg" onClick={toCheckout}>Continue to payment <ArrowRight className="h-4 w-4" /></Button></div>
            </Card>
          )}
        </div>

        {/* Summary panel */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <img src={t.photoUrl} alt="" className="h-12 w-12 rounded-full bg-sage-200 object-cover" />
              <div><p className="font-semibold">{t.displayName}</p><p className="text-xs text-ink-muted">{t.title}</p></div>
            </div>
            <hr className="my-4 border-[color:var(--border)]" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink-muted">Session</span><span>{duration}m {sessionType}</span></div>
              {selectedSlot && <div className="flex justify-between"><span className="text-ink-muted">When</span><span className="text-right">{formatDateInZone(selectedSlot, tz)}<br />{formatTimeInZone(selectedSlot, tz)} {tzAbbrev(tz)}</span></div>}
              <div className="flex justify-between"><span className="text-ink-muted">Fee</span><span>{formatMoney(feeUSD, currency)}</span></div>
              <div className="flex justify-between"><span className="text-ink-muted">Taxes & fees</span><span>{formatMoney(taxUSD, currency)}</span></div>
            </div>
            <hr className="my-3 border-[color:var(--border)]" />
            <div className="flex items-center justify-between"><span className="font-semibold">Total</span><span className="font-heading text-xl font-bold text-forest-700 dark:text-sage-100">{formatMoney(totalUSD, currency)}</span></div>
            {currency !== "USD" && <p className="mt-1 text-[11px] text-ink-muted">Estimate converted from USD. Final billing currency confirmed at checkout.</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-start justify-between gap-4"><span className="text-ink-muted">{label}</span><span className="text-right font-medium">{children}</span></div>;
}

// ---------------------------------------------------------------------------
const PAY_METHODS = [
  { id: "card", label: "Card", icon: CreditCard, note: "Visa, Mastercard, Amex" },
  { id: "upi", label: "UPI", icon: Smartphone, note: "For Indian payments" },
  { id: "apple_pay", label: "Apple Pay", icon: Smartphone, note: "Placeholder" },
  { id: "google_pay", label: "Google Pay", icon: Smartphone, note: "Placeholder" },
];

export function Checkout() {
  const navigate = useNavigate();
  const { bookingDraft, updateBooking, currency, timezone, paymentScenario, pushToast } = useStore();
  const [method, setMethod] = useState<"card" | "upi" | "apple_pay" | "google_pay">("card");
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(0);
  const [processing, setProcessing] = useState(false);

  const t = bookingDraft ? getTherapist(bookingDraft.therapistId) : null;
  if (!bookingDraft || !t || !bookingDraft.startISO) {
    return <div className="mx-auto max-w-md py-16 text-center"><p className="text-ink-muted">Your booking session expired.</p><Link to="/client/explore" className="mt-4 inline-block"><Button>Start again</Button></Link></div>;
  }

  const pricing = t.pricing.find((p) => p.duration === bookingDraft.durationMinutes) ?? t.pricing[0];
  const feeUSD = bookingDraft.feeUSD ?? (bookingDraft.sessionType === "couples" ? pricing.couplesFeeUSD ?? pricing.individualFeeUSD : pricing.individualFeeUSD);
  const discountUSD = applied;
  const taxUSD = Math.round((feeUSD - discountUSD) * 0.05 * 100) / 100;
  const totalUSD = Math.round((feeUSD - discountUSD + taxUSD) * 100) / 100;

  const pay = async () => {
    if (processing) return; // duplicate-payment prevention
    setProcessing(true);
    // Persist the exact amounts & method so the payment record and confirmation agree.
    updateBooking({ feeUSD, discountUSD, taxUSD, totalUSD, method, couponCode: applied > 0 ? "WELCOME10" : undefined });
    const res = await simulatePayment(paymentScenario);
    setProcessing(false);
    navigate(`/client/payment-result?status=${res.status}&ref=${res.reference ?? ""}`);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/client/booking" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <h1 className="mt-3 font-heading text-2xl font-bold">Checkout</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-heading font-bold">Payment method</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {PAY_METHODS.map((m) => (
                <button key={m.id} onClick={() => setMethod(m.id as any)} className={cn("flex items-center gap-3 rounded-xl border p-3 text-left", method === m.id ? "border-forest bg-sage-50 dark:bg-forest/10" : "border-[color:var(--border)] hover:border-forest/40")}>
                  <m.icon className="h-5 w-5 text-forest" />
                  <div><p className="text-sm font-medium">{m.label}</p><p className="text-xs text-ink-muted">{m.note}</p></div>
                  {method === m.id && <Check className="ml-auto h-4 w-4 text-forest" />}
                </button>
              ))}
            </div>
            {method === "card" && (
              <div className="mt-4 space-y-3">
                <Field label="Card number"><Input placeholder="•••• •••• •••• ••••" disabled /></Field>
                <div className="grid grid-cols-2 gap-3"><Field label="Expiry"><Input placeholder="MM / YY" disabled /></Field><Field label="CVV"><Input placeholder="•••" disabled /></Field></div>
                <p className="text-xs text-ink-muted">Card entry is disabled — this is a simulated checkout. No real card details are collected.</p>
              </div>
            )}
            {method === "upi" && <p className="mt-4 rounded-xl bg-sage-50 p-3 text-sm text-ink-muted dark:bg-white/5">You'd approve this in your UPI app. No real UPI PIN is ever entered here.</p>}
          </Card>

          <Card className="p-5">
            <h2 className="font-heading font-bold">Coupon</h2>
            <div className="mt-3 flex gap-2">
              <Input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Enter code (try WELCOME10)" />
              <Button variant="outline" onClick={() => { if (coupon.toUpperCase() === "WELCOME10") { setApplied(Math.round(feeUSD * 0.1 * 100) / 100); pushToast({ title: "Coupon applied", variant: "success" }); } else pushToast({ title: "Invalid coupon", variant: "error" }); }}>Apply</Button>
            </div>
          </Card>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="p-5">
            <div className="flex items-center gap-3"><img src={t.photoUrl} alt="" className="h-11 w-11 rounded-full bg-sage-200 object-cover" /><div><p className="text-sm font-semibold">{t.displayName}</p><p className="text-xs text-ink-muted">{bookingDraft.durationMinutes}m {bookingDraft.sessionType}</p></div></div>
            <p className="mt-2 text-sm text-ink-muted">{formatDateTimeInZone(bookingDraft.startISO, timezone)}</p>
            <hr className="my-4 border-[color:var(--border)]" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink-muted">Session fee</span><span>{formatMoney(feeUSD, currency)}</span></div>
              {discountUSD > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>−{formatMoney(discountUSD, currency)}</span></div>}
              <div className="flex justify-between"><span className="text-ink-muted">Taxes & fees</span><span>{formatMoney(taxUSD, currency)}</span></div>
            </div>
            <hr className="my-3 border-[color:var(--border)]" />
            <div className="flex items-center justify-between"><span className="font-semibold">Total payable</span><span className="font-heading text-xl font-bold text-forest-700 dark:text-sage-100">{formatMoney(totalUSD, currency)}</span></div>
            <p className="mt-1 text-[11px] text-ink-muted">Billed in {currency}. {currency !== "USD" && "Converted from USD at an estimated rate."}</p>
            <Button className="mt-4 w-full" size="lg" onClick={pay} loading={processing}>{processing ? "Processing…" : `Pay & confirm ${formatMoney(totalUSD, currency, { round: true })}`}</Button>
            <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-ink-muted"><ShieldCheck className="h-3 w-3" /> Simulated secure payment · scenario: {paymentScenario}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
export function PaymentResult() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { confirmBooking } = useStore();
  const status = params.get("status") ?? "success";
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if ((status === "success" || status === "booking_pending") && !confirmed) {
      const appt = confirmBooking();
      if (appt) setConfirmed(true);
    }
  }, [status]);

  const config: Record<string, { icon: any; tone: string; title: string; body: string }> = {
    success: { icon: CheckCircle2, tone: "text-success", title: "Payment successful", body: "Your session is booked and confirmed." },
    booking_pending: { icon: Loader2, tone: "text-info", title: "Payment received", body: "We're confirming your slot — this usually takes a moment." },
    pending: { icon: Clock, tone: "text-warning", title: "Payment pending", body: "Your payment is still processing. We'll confirm your booking once it clears." },
    failed: { icon: XCircle, tone: "text-danger", title: "Payment failed", body: "Your payment couldn't be processed. No charge was made. Please try again." },
    cancelled: { icon: XCircle, tone: "text-ink-muted", title: "Payment cancelled", body: "You cancelled the payment. Your booking details are saved." },
  };
  const c = config[status] ?? config.success;
  const Icon = c.icon;

  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <Icon className={cn("mx-auto h-16 w-16", c.tone, status === "booking_pending" && "animate-spin")} />
      <h1 className="mt-4 font-heading text-2xl font-bold">{c.title}</h1>
      <p className="mt-2 text-ink-muted">{c.body}</p>
      <div className="mt-6 flex flex-col gap-2">
        {(status === "success" || status === "booking_pending") && <Button size="lg" onClick={() => navigate("/client/booking-confirmation")}>View confirmation</Button>}
        {(status === "failed" || status === "cancelled") && <Button size="lg" onClick={() => navigate("/client/checkout")}><RefreshCw className="h-4 w-4" /> Retry payment</Button>}
        {status === "pending" && <Button size="lg" onClick={() => navigate("/client/sessions")}>Go to my sessions</Button>}
        <Button variant="ghost" onClick={() => navigate("/client/home")}>Back to dashboard</Button>
      </div>
      <p className="mt-6 text-xs text-ink-faint">Only one confirmed appointment is created even if you retry — duplicate payments are prevented.</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
export function BookingConfirmation() {
  const navigate = useNavigate();
  const { appointments, payments, timezone, client } = useStore();
  const latest = [...appointments].filter((a) => a.clientId === client.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0];
  const t = latest ? getTherapist(latest.therapistId) : null;
  if (!latest || !t) return <div className="py-16 text-center text-ink-muted">No recent booking found.</div>;
  const tz = timezone;
  const payment = payments.find((p) => p.appointmentId === latest.id);

  const downloadICS = () => {
    const start = new Date(latest.startISO);
    const end = new Date(start.getTime() + latest.durationMinutes * 60000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//India Therapist//Demo//EN\nBEGIN:VEVENT\nUID:${latest.id}@indiatherapist.demo\nDTSTAMP:${fmt(new Date())}\nDTSTART:${fmt(start)}\nDTEND:${fmt(end)}\nSUMMARY:Therapy session with ${t.displayName}\nDESCRIPTION:India Therapist (demo) ${latest.durationMinutes}-min ${latest.sessionType} video session\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "india-therapist-session.ics"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-lg py-6">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-soft"><CheckCircle2 className="h-9 w-9 text-success" /></div>
        <h1 className="mt-4 font-heading text-2xl font-bold">You're booked!</h1>
        <p className="mt-2 text-ink-muted">A confirmation is in your notifications. We'll remind you before the session.</p>
      </div>
      <Card className="mt-6 p-5">
        <div className="flex items-center gap-3"><img src={t.photoUrl} alt="" className="h-14 w-14 rounded-full bg-sage-200 object-cover" /><div><p className="font-heading font-bold">{t.displayName}</p><p className="text-sm text-ink-muted">{t.title}</p></div></div>
        <hr className="my-4 border-[color:var(--border)]" />
        <div className="space-y-2 text-sm">
          <Row label="When">{formatDateTimeInZone(latest.startISO, tz)} ({tzAbbrev(tz)})</Row>
          <Row label="Duration">{latest.durationMinutes} minutes</Row>
          <Row label="Format">Secure video</Row>
          <Row label="Paid">{payment ? formatMoney(payment.totalUSD, payment.currency) : formatMoney(latest.priceUSD, latest.currency)}</Row>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={downloadICS}><CalendarPlus className="h-4 w-4" /> Add to calendar</Button>
          <Button variant="outline" onClick={() => navigate("/client/payments")}><Download className="h-4 w-4" /> Receipt</Button>
        </div>
        <Button className="mt-2 w-full" onClick={() => navigate("/client/sessions")}>Go to my sessions</Button>
      </Card>
    </div>
  );
}
