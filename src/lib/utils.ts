import { currencyByCode, CURRENCIES } from "./taxonomy";

// --- Currency (spec §15) -----------------------------------------------------
// All prices are stored in USD and converted for display. Conversions are
// demonstration FX only and clearly distinguished from a final billed amount.
export function convertFromUSD(usd: number, currencyCode: string): number {
  return usd * currencyByCode(currencyCode).rateFromUSD;
}

export function formatMoney(usd: number, currencyCode: string, opts?: { round?: boolean }): string {
  const cur = currencyByCode(currencyCode);
  const value = convertFromUSD(usd, currencyCode);
  const rounded = opts?.round ? Math.round(value) : value;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: cur.code,
      maximumFractionDigits: cur.code === "INR" ? 0 : rounded % 1 === 0 ? 0 : 2,
    }).format(rounded);
  } catch {
    return `${cur.symbol}${rounded.toFixed(0)}`;
  }
}

export function currencySymbol(code: string): string {
  return currencyByCode(code).symbol;
}

export function listCurrencies() {
  return CURRENCIES;
}

// --- Dates / timezones (spec §14, §32) --------------------------------------
// Mock appointment times are stored in UTC and converted for display using
// IANA timezone identifiers via the Intl API (handles DST automatically).
export function formatInZone(
  iso: string,
  timeZone: string,
  opts: Intl.DateTimeFormatOptions = {}
): string {
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone, ...opts }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function formatDateInZone(iso: string, timeZone: string): string {
  return formatInZone(iso, timeZone, { weekday: "short", day: "numeric", month: "short" });
}

export function formatTimeInZone(iso: string, timeZone: string): string {
  return formatInZone(iso, timeZone, { hour: "2-digit", minute: "2-digit", hour12: true });
}

export function formatDateTimeInZone(iso: string, timeZone: string): string {
  return formatInZone(iso, timeZone, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function tzAbbrev(timeZone: string, iso = new Date().toISOString()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(new Date(iso));
    return parts.find((p) => p.type === "timeZoneName")?.value ?? timeZone;
  } catch {
    return timeZone;
  }
}

export function guessTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
  } catch {
    return "Asia/Kolkata";
  }
}

// The calendar date (yyyy-mm-dd) that a UTC instant falls on, in a given zone.
// Changing the zone can change the date (spec §3.7), so slot lists must group by
// this value, not by the therapist's calendar date.
export function localCalendarDate(iso: string, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(iso));
    const y = parts.find((p) => p.type === "year")?.value ?? "1970";
    const m = parts.find((p) => p.type === "month")?.value ?? "01";
    const d = parts.find((p) => p.type === "day")?.value ?? "01";
    return `${y}-${m}-${d}`;
  } catch {
    return iso.slice(0, 10);
  }
}

// A long, human label for a local calendar date key (e.g. "Sat, 13 Dec 2026"),
// rendered from a representative instant so it is locale/zone consistent.
export function localDateHeading(iso: string, timeZone: string): string {
  return formatInZone(iso, timeZone, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

// Group available slots by the viewer's local calendar date (spec §3.7, §3.10).
export interface SlotGroup {
  dateKey: string; // yyyy-mm-dd in the viewer's zone
  heading: string; // human label
  slots: { startISO: string; durationMinutes: number; available: boolean }[];
}
export function groupSlotsByLocalDate(
  slots: { startISO: string; durationMinutes: number; available: boolean }[],
  timeZone: string
): SlotGroup[] {
  const map = new Map<string, SlotGroup>();
  for (const s of slots) {
    const dateKey = localCalendarDate(s.startISO, timeZone);
    if (!map.has(dateKey)) map.set(dateKey, { dateKey, heading: localDateHeading(s.startISO, timeZone), slots: [] });
    map.get(dateKey)!.slots.push(s);
  }
  return [...map.values()].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

// Booking-window validation: is an instant within [minNoticeH, horizonDays]?
export function withinBookingWindow(iso: string, minNoticeHours = 2, horizonDays = 60): boolean {
  const ms = new Date(iso).getTime();
  const now = Date.now();
  return ms >= now + minNoticeHours * 3600000 && ms <= now + horizonDays * 86400000;
}

// Appointment conflict detection — do two [start, start+dur) intervals overlap?
export function appointmentsOverlap(aStartISO: string, aDur: number, bStartISO: string, bDur: number): boolean {
  const aS = new Date(aStartISO).getTime();
  const aE = aS + aDur * 60000;
  const bS = new Date(bStartISO).getTime();
  const bE = bS + bDur * 60000;
  return aS < bE && bS < aE;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const abs = Math.abs(diff);
  const future = diff < 0;
  const mins = Math.round(abs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return future ? `in ${mins}m` : `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return future ? `in ${hrs}h` : `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return future ? `in ${days}d` : `${days}d ago`;
  const months = Math.round(days / 30);
  if (months < 12) return future ? `in ${months}mo` : `${months}mo ago`;
  return new Date(iso).toLocaleDateString();
}

export function addMinutesISO(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60000).toISOString();
}

export function endTimeISO(startISO: string, durationMinutes: number): string {
  return addMinutesISO(startISO, durationMinutes);
}

export function countdown(toISO: string): { done: boolean; label: string } {
  const diff = new Date(toISO).getTime() - Date.now();
  if (diff <= 0) return { done: true, label: "now" };
  const mins = Math.floor(diff / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const d = Math.floor(h / 24);
  if (d > 0) return { done: false, label: `${d}d ${h % 24}h` };
  if (h > 0) return { done: false, label: `${h}h ${m}m` };
  return { done: false, label: `${m}m` };
}

// --- Misc --------------------------------------------------------------------
export function initials(name: string): string {
  return name
    .replace(/^(Dr\.?|Prof\.?)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function pluralize(n: number, word: string, plural?: string): string {
  return `${n} ${n === 1 ? word : plural ?? word + "s"}`;
}

export function titleCase(s: string): string {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
