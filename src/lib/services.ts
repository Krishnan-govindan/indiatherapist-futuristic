// ============================================================================
// India Therapist 2.0 — Mock service adapters (spec §35)
// Every function returns typed, deterministic results with simulated latency.
// No query is ever sent to a real AI, search or backend service. These are the
// clean integration contracts a real backend can later implement unchanged.
// ============================================================================
import type {
  TherapistPublicProfile,
  ClientPreferences,
  AppointmentSlot,
  Appointment,
  PaymentScenario,
} from "./types";
import { PUBLISHED_THERAPISTS, THERAPIST_SCHEDULES, getTherapist } from "./mockData";
import { CONCERNS, LANGUAGES } from "./taxonomy";

export const simulateNetwork = (ms = 450) => new Promise<void>((r) => setTimeout(r, ms));

// ---- Filters ---------------------------------------------------------------
export interface SearchFilters {
  query?: string;
  concerns?: string[];
  languages?: string[];
  categories?: string[];
  gender?: string;
  minExperience?: number;
  feeRange?: [number, number];
  durations?: number[];
  availability?: "any" | "today" | "tomorrow" | "week";
  timeOfDay?: ("morning" | "afternoon" | "evening")[];
  verifiedOnly?: boolean;
  nriOnly?: boolean;
  couplesOnly?: boolean;
  minRating?: number;
  acceptingOnly?: boolean;
  clientCountry?: string;
  clientTimezone?: string; // the viewer's selected IANA zone (spec §3.10)
}

export type SortKey =
  | "recommended"
  | "availability"
  | "rating"
  | "reviews"
  | "experience"
  | "price_asc"
  | "price_desc";

// ---- Deterministic natural-language interpretation (spec §11) --------------
export interface QueryInterpretation {
  text: string;
  tokens: string[];
  concerns: string[];
  languages: string[];
  gender?: string;
  minExperience?: number;
  affordable?: boolean;
  nri?: boolean;
  weekend?: boolean;
  nameMatch?: string;
}

export function interpretQuery(raw: string): QueryInterpretation {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const tokens = lower.split(/\s+/).filter(Boolean);

  const concerns: string[] = [];
  for (const c of CONCERNS) {
    if (lower.includes(c.label.toLowerCase().split(" ")[0]) || c.synonyms?.some((s) => lower.includes(s))) {
      concerns.push(c.id);
    }
  }
  const languages: string[] = [];
  for (const l of LANGUAGES) {
    if (lower.includes(l.label.toLowerCase())) languages.push(l.code);
  }

  let gender: string | undefined;
  if (/\bfemale\b|\bwoman\b|\bher\b/.test(lower)) gender = "female";
  else if (/\bmale\b|\bman\b|\bhim\b/.test(lower)) gender = "male";

  let minExperience: number | undefined;
  const expMatch = lower.match(/(\d{1,2})\s*(?:\+)?\s*years?/);
  if (expMatch) minExperience = parseInt(expMatch[1], 10);

  const affordable = /\baffordable|cheap|budget|low ?cost\b/.test(lower);
  const nri = /\bnri|abroad|overseas|expat|immigrant\b/.test(lower);
  const weekend = /\bweekend|saturday|sunday\b/.test(lower);

  return { text, tokens, concerns, languages, gender, minExperience, affordable, nri, weekend };
}

function matchesText(t: TherapistPublicProfile, interp: QueryInterpretation): boolean {
  if (!interp.text) return true;
  const hay = [
    t.displayName,
    t.title,
    ...t.languages.map((l) => LANGUAGES.find((x) => x.code === l)?.label ?? l),
    ...t.concerns.map((c) => CONCERNS.find((x) => x.id === c)?.label ?? c),
    ...t.approaches,
  ]
    .join(" ")
    .toLowerCase();
  // name/direct token hit
  const tokenHit = interp.tokens.some((tok) => tok.length > 2 && hay.includes(tok));
  const concernHit = interp.concerns.length === 0 || interp.concerns.some((c) => t.concerns.includes(c));
  const langHit = interp.languages.length === 0 || interp.languages.some((l) => t.languages.includes(l));
  const genderHit = !interp.gender || t.gender === interp.gender;
  const expHit = !interp.minExperience || t.yearsExperience >= interp.minExperience;
  const nriHit = !interp.nri || t.nriExperience;
  // Require at least one meaningful signal to match
  const anySignal =
    interp.concerns.length || interp.languages.length || interp.gender || interp.minExperience || interp.nri;
  if (anySignal) return concernHit && langHit && genderHit && expHit && nriHit;
  return tokenHit;
}

function minFee(t: TherapistPublicProfile): number {
  return Math.min(...t.pricing.map((p) => p.individualFeeUSD));
}

function availabilityBucket(iso: string, tz: string): "today" | "tomorrow" | "week" | "later" {
  const now = new Date();
  const target = new Date(iso);
  const dayMs = 86400000;
  const fmt = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const todayStr = fmt(now);
  const tomorrowStr = fmt(new Date(now.getTime() + dayMs));
  const targetStr = fmt(target);
  if (targetStr === todayStr) return "today";
  if (targetStr === tomorrowStr) return "tomorrow";
  if (target.getTime() - now.getTime() <= 7 * dayMs) return "week";
  return "later";
}

// ---- Search ----------------------------------------------------------------
export interface SearchResult {
  items: TherapistPublicProfile[];
  total: number;
  interpretation: QueryInterpretation;
  page: number;
  pageSize: number;
}

export async function searchTherapists(
  filters: SearchFilters,
  sort: SortKey = "recommended",
  page = 1,
  pageSize = 12,
  prefs?: ClientPreferences
): Promise<SearchResult> {
  await simulateNetwork(380);
  const interp = interpretQuery(filters.query ?? "");
  // "Available today/tomorrow" must be evaluated in the client's selected
  // timezone, not the therapist's or the server's (spec §3.10, Test 23).
  const tz = filters.clientTimezone || "Asia/Kolkata";

  let items = PUBLISHED_THERAPISTS.filter((t) => {
    if (!matchesText(t, interp)) return false;
    if (filters.concerns?.length && !filters.concerns.some((c) => t.concerns.includes(c))) return false;
    if (filters.languages?.length && !filters.languages.some((l) => t.languages.includes(l))) return false;
    if (filters.categories?.length && !filters.categories.includes(t.category)) return false;
    if (filters.gender && filters.gender !== "any" && t.gender !== filters.gender) return false;
    if (filters.minExperience && t.yearsExperience < filters.minExperience) return false;
    if (filters.durations?.length && !filters.durations.some((d) => t.pricing.some((p) => p.duration === d))) return false;
    if (filters.feeRange) {
      const fee = minFee(t);
      if (fee < filters.feeRange[0] || fee > filters.feeRange[1]) return false;
    }
    if (filters.verifiedOnly && !t.verified) return false;
    if (filters.nriOnly && !t.nriExperience) return false;
    if (filters.couplesOnly && !t.couplesExperience) return false;
    if (filters.minRating && t.rating < filters.minRating) return false;
    if (filters.acceptingOnly && !t.acceptingNewClients) return false;
    if (filters.availability && filters.availability !== "any") {
      const bucket = availabilityBucket(t.nextAvailableISO, tz);
      if (filters.availability === "today" && bucket !== "today") return false;
      if (filters.availability === "tomorrow" && !(bucket === "today" || bucket === "tomorrow")) return false;
      if (filters.availability === "week" && bucket === "later") return false;
    }
    return true;
  });

  // --- Sorting ---
  const score = (t: TherapistPublicProfile) => {
    let s = 0;
    if (prefs) {
      s += prefs.concerns.filter((c) => t.concerns.includes(c)).length * 8;
      s += prefs.preferredLanguages.filter((l) => t.languages.includes(l)).length * 6;
      if (prefs.wantsNriExperience && t.nriExperience) s += 6;
      if (prefs.preferredGender && prefs.preferredGender !== "any" && t.gender === prefs.preferredGender) s += 4;
      const fee = minFee(t);
      if (fee >= prefs.priceRange[0] && fee <= prefs.priceRange[1]) s += 5;
    }
    s += interp.concerns.filter((c) => t.concerns.includes(c)).length * 5;
    s += interp.languages.filter((l) => t.languages.includes(l)).length * 4;
    if (interp.nri && t.nriExperience) s += 4;
    // eligibility, availability and suitability over popularity (spec §11)
    const bucket = availabilityBucket(t.nextAvailableISO, tz);
    s += bucket === "today" ? 5 : bucket === "tomorrow" ? 3 : bucket === "week" ? 1 : 0;
    if (t.acceptingNewClients) s += 3;
    s += t.rating; // gentle tiebreak
    return s;
  };

  switch (sort) {
    case "recommended":
      items = [...items].sort((a, b) => score(b) - score(a));
      break;
    case "availability":
      items = [...items].sort((a, b) => +new Date(a.nextAvailableISO) - +new Date(b.nextAvailableISO));
      break;
    case "rating":
      items = [...items].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case "reviews":
      items = [...items].sort((a, b) => b.reviewCount - a.reviewCount);
      break;
    case "experience":
      items = [...items].sort((a, b) => b.yearsExperience - a.yearsExperience);
      break;
    case "price_asc":
      items = [...items].sort((a, b) => minFee(a) - minFee(b));
      break;
    case "price_desc":
      items = [...items].sort((a, b) => minFee(b) - minFee(a));
      break;
  }

  const total = items.length;
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total, interpretation: interp, page, pageSize };
}

export interface AutocompleteItem {
  type: "concern" | "language" | "name" | "suggestion";
  label: string;
  value: string;
}

export function autocomplete(q: string): AutocompleteItem[] {
  const lower = q.toLowerCase().trim();
  if (!lower) return [];
  const out: AutocompleteItem[] = [];
  for (const c of CONCERNS) {
    if (c.label.toLowerCase().includes(lower)) out.push({ type: "concern", label: c.label, value: c.label });
  }
  for (const l of LANGUAGES) {
    if (l.label.toLowerCase().includes(lower)) out.push({ type: "language", label: `${l.label} speaking`, value: `${l.label} speaking therapist` });
  }
  for (const t of PUBLISHED_THERAPISTS.slice(0, 120)) {
    if (t.displayName.toLowerCase().includes(lower)) out.push({ type: "name", label: t.displayName, value: t.displayName });
  }
  return out.slice(0, 8);
}

// ---- Matching (spec §9) ----------------------------------------------------
export interface MatchResult {
  therapist: TherapistPublicProfile;
  scorePct: number;
  reasons: string[];
}

export async function getMatches(prefs: ClientPreferences, limit = 6): Promise<MatchResult[]> {
  await simulateNetwork(700);
  const scored = PUBLISHED_THERAPISTS.filter((t) => t.acceptingNewClients).map((t) => {
    const reasons: string[] = [];
    let s = 0;
    const concernHits = prefs.concerns.filter((c) => t.concerns.includes(c));
    if (concernHits.length) {
      s += concernHits.length * 20;
      reasons.push(`Supports ${concernHits.map((c) => CONCERNS.find((x) => x.id === c)?.label).slice(0, 2).join(" & ")}`);
    }
    const langHits = prefs.preferredLanguages.filter((l) => t.languages.includes(l));
    if (langHits.length) {
      s += langHits.length * 16;
      reasons.push(`Speaks ${langHits.map((l) => LANGUAGES.find((x) => x.code === l)?.label).join(", ")}`);
    }
    if (prefs.wantsNriExperience && t.nriExperience) {
      s += 14;
      reasons.push("Experience supporting NRIs");
    }
    if (prefs.preferredGender && prefs.preferredGender !== "any" && t.gender === prefs.preferredGender) {
      s += 10;
      reasons.push("Matches your gender preference");
    }
    const fee = minFee(t);
    if (fee >= prefs.priceRange[0] && fee <= prefs.priceRange[1]) {
      s += 10;
      reasons.push("Within your price range");
    }
    if (prefs.sessionFormat === "couples" && t.couplesExperience) {
      s += 8;
      reasons.push("Offers couples sessions");
    }
    s += Math.min(t.rating, 5);
    return { therapist: t, raw: s, reasons };
  });
  const max = Math.max(...scored.map((x) => x.raw), 1);
  return scored
    .sort((a, b) => b.raw - a.raw)
    .slice(0, limit)
    .map((x) => ({
      therapist: x.therapist,
      scorePct: Math.min(99, Math.round((x.raw / max) * 100)),
      reasons: x.reasons.slice(0, 3),
    }));
}

// ---- Availability (spec §14) -----------------------------------------------
// Resolve a timezone's UTC offset (minutes) near a given instant, DST-aware.
function zoneOffsetMinutes(timeZone: string, atUTCms: number): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
    }).formatToParts(new Date(atUTCms));
    const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+00:00";
    const m = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    const sign = m[1] === "-" ? -1 : 1;
    return sign * (parseInt(m[2], 10) * 60 + (m[3] ? parseInt(m[3], 10) : 0));
  } catch {
    return 0;
  }
}

// Build a UTC ISO string from a wall-clock time in a given timezone.
function wallClockToUTC(y: number, mo: number, d: number, h: number, min: number, timeZone: string): string {
  const treated = Date.UTC(y, mo, d, h, min, 0);
  const offset = zoneOffsetMinutes(timeZone, treated);
  return new Date(treated - offset * 60000).toISOString();
}

// Optional per-therapist availability override (spec §8 — therapist edits their
// availability and the client booking view reflects it). Defaults fall back to
// the seeded schedule.
export interface AvailabilityOverride {
  workdays?: number[];
  workStart?: number;
  workEnd?: number;
  buffer?: number;
  blocked?: string[]; // yyyy-mm-dd dates blocked off (therapist local)
  minNoticeHours?: number;
  horizonDays?: number;
}

export async function getSlots(
  therapistId: string,
  dateISO: string, // yyyy-mm-dd (therapist-local calendar date)
  durationMinutes: number,
  bookedUTC: string[] = [],
  override?: AvailabilityOverride
): Promise<AppointmentSlot[]> {
  await simulateNetwork(300);
  const t = getTherapist(therapistId);
  const sched = THERAPIST_SCHEDULES[therapistId];
  if (!t || !sched) return [];

  const workdays = override?.workdays ?? sched.workdays;
  const workStart = override?.workStart ?? sched.workStart;
  const workEnd = override?.workEnd ?? sched.workEnd;
  const buffer = override?.buffer ?? sched.buffer;
  const blockedDates = override?.blocked ?? sched.blocked ?? [];
  const minNoticeMs = (override?.minNoticeHours ?? 2) * 3600000;
  const maxHorizonMs = (override?.horizonDays ?? 60) * 86400000;

  const [y, mo, d] = dateISO.split("-").map((x) => parseInt(x, 10));
  const weekday = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  if (!workdays.includes(weekday)) return [];
  if (blockedDates.includes(dateISO)) return []; // therapist blocked this day (spec §8)

  const step = durationMinutes + buffer;
  const slots: AppointmentSlot[] = [];
  const nowMs = Date.now();

  for (let minutes = workStart * 60; minutes + durationMinutes <= workEnd * 60; minutes += step) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const startISO = wallClockToUTC(y, mo - 1, d, h, m, t.timezone);
    const startMs = new Date(startISO).getTime();
    if (startMs < nowMs + minNoticeMs) continue;
    if (startMs > nowMs + maxHorizonMs) continue;
    // deterministic pseudo-booked pattern + real booked list
    const hash = (therapistId.charCodeAt(3) + h * 7 + d * 3) % 5;
    const blocked = hash === 0;
    const isBooked = bookedUTC.includes(startISO);
    slots.push({ startISO, durationMinutes, available: !blocked && !isBooked });
  }
  return slots;
}

export function nextAvailableDates(therapistId: string, count = 14): string[] {
  const sched = THERAPIST_SCHEDULES[therapistId];
  const t = getTherapist(therapistId);
  if (!sched || !t) return [];
  const out: string[] = [];
  const start = new Date();
  for (let i = 0; i < 45 && out.length < count; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    if (sched.workdays.includes(d.getDay())) {
      out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
  }
  return out;
}

// ---- Payment simulation (spec §15) -----------------------------------------
export interface PaymentSimResult {
  status: "success" | "failed" | "pending" | "cancelled" | "booking_pending";
  message: string;
  reference?: string;
}

export async function simulatePayment(scenario: PaymentScenario): Promise<PaymentSimResult> {
  await simulateNetwork(1200);
  switch (scenario) {
    case "success":
      return { status: "success", message: "Payment approved (simulated).", reference: `IT-${Date.now().toString().slice(-8)}` };
    case "failed":
      return { status: "failed", message: "Your card was declined (simulated). Please try another method." };
    case "pending":
      return { status: "pending", message: "Payment is processing (simulated). We'll confirm shortly." };
    case "cancelled":
      return { status: "cancelled", message: "Payment was cancelled (simulated)." };
    case "booking_pending":
      return { status: "booking_pending", message: "Payment succeeded; confirming your slot (simulated).", reference: `IT-${Date.now().toString().slice(-8)}` };
  }
}

// ---- Eligibility (spec §31) ------------------------------------------------
export function isEligible(t: TherapistPublicProfile, clientCountry: string): boolean {
  const e = t.eligibility.find((x) => x.countryCode === clientCountry);
  return e ? e.eligible : true;
}

export function eligibleAlternatives(clientCountry: string, concern?: string, limit = 4): TherapistPublicProfile[] {
  return PUBLISHED_THERAPISTS.filter(
    (t) => isEligible(t, clientCountry) && t.acceptingNewClients && (!concern || t.concerns.includes(concern))
  ).slice(0, limit);
}
