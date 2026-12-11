// ============================================================================
// India Therapist 2.0 — Timezone catalogue & search (spec §3)
// A single, reusable source of IANA timezone options. The curated list covers
// the markets named in the spec with human-readable labels; full IANA search is
// available via Intl.supportedValuesOf when the runtime provides it, so users are
// never limited to the curated set. No fixed UTC offsets are assumed anywhere —
// all conversion/formatting is done through the Intl API (DST-aware).
// ============================================================================

export interface TimezoneOption {
  id: string; // IANA identifier, e.g. "America/Los_Angeles"
  label: string; // human-readable, e.g. "United States — Los Angeles (Pacific Time)"
  keywords: string; // lowercase search haystack (city, country, aliases)
}

// Curated, ordered list of the markets the spec calls out explicitly.
export const CURATED_TIMEZONES: TimezoneOption[] = [
  { id: "Asia/Kolkata", label: "India — Kolkata (IST)", keywords: "india kolkata calcutta mumbai delhi bengaluru chennai ist indian standard" },
  { id: "America/Los_Angeles", label: "United States — Los Angeles (Pacific Time)", keywords: "usa united states los angeles san francisco california pacific pst pdt" },
  { id: "America/Denver", label: "United States — Denver (Mountain Time)", keywords: "usa united states denver colorado mountain mst mdt" },
  { id: "America/Chicago", label: "United States — Chicago (Central Time)", keywords: "usa united states chicago texas illinois central cst cdt" },
  { id: "America/New_York", label: "United States — New York (Eastern Time)", keywords: "usa united states new york boston eastern est edt" },
  { id: "America/Toronto", label: "Canada — Toronto", keywords: "canada toronto ontario eastern" },
  { id: "America/Vancouver", label: "Canada — Vancouver", keywords: "canada vancouver british columbia pacific" },
  { id: "Europe/London", label: "United Kingdom — London", keywords: "uk united kingdom london england britain gmt bst" },
  { id: "Europe/Berlin", label: "Germany — Berlin", keywords: "germany berlin cet cest europe" },
  { id: "Europe/Paris", label: "France — Paris", keywords: "france paris cet cest europe" },
  { id: "Asia/Dubai", label: "United Arab Emirates — Dubai", keywords: "uae united arab emirates dubai abu dhabi gulf gst" },
  { id: "Asia/Qatar", label: "Qatar — Doha", keywords: "qatar doha gulf" },
  { id: "Asia/Singapore", label: "Singapore", keywords: "singapore sgt" },
  { id: "Asia/Kuala_Lumpur", label: "Malaysia — Kuala Lumpur", keywords: "malaysia kuala lumpur myt" },
  { id: "Australia/Sydney", label: "Australia — Sydney", keywords: "australia sydney new south wales aedt aest" },
  { id: "Australia/Melbourne", label: "Australia — Melbourne", keywords: "australia melbourne victoria aedt aest" },
  { id: "Australia/Perth", label: "Australia — Perth", keywords: "australia perth western awst" },
  { id: "Pacific/Auckland", label: "New Zealand — Auckland", keywords: "new zealand auckland nzdt nzst" },
  { id: "Asia/Tokyo", label: "Japan — Tokyo", keywords: "japan tokyo jst" },
];

const CURATED_IDS = new Set(CURATED_TIMEZONES.map((t) => t.id));

// Prettify an arbitrary IANA id into "Region — City" for search results.
function prettifyIana(id: string): string {
  const parts = id.split("/");
  const city = (parts[parts.length - 1] ?? id).replace(/_/g, " ");
  const region = (parts[0] ?? "").replace(/_/g, " ");
  return region && region !== city ? `${region} — ${city}` : city;
}

// The full IANA set, when the runtime supports it (lazy, cached).
let _allCache: TimezoneOption[] | null = null;
export function allTimezones(): TimezoneOption[] {
  if (_allCache) return _allCache;
  let ids: string[] = [];
  try {
    // Available in modern engines; falls back gracefully if absent.
    const fn = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
    if (typeof fn === "function") ids = fn("timeZone");
  } catch {
    ids = [];
  }
  const extras = ids
    .filter((id) => !CURATED_IDS.has(id))
    .map<TimezoneOption>((id) => ({
      id,
      label: prettifyIana(id),
      keywords: id.toLowerCase().replace(/[/_]/g, " "),
    }));
  _allCache = [...CURATED_TIMEZONES, ...extras];
  return _allCache;
}

// Search by city, country or recognizable zone name. Curated markets rank first.
export function searchTimezones(query: string, limit = 12): TimezoneOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return CURATED_TIMEZONES.slice(0, limit);
  const all = allTimezones();
  const hits = all.filter((t) => t.keywords.includes(q) || t.label.toLowerCase().includes(q) || t.id.toLowerCase().includes(q));
  // Curated (already first in the array) naturally sort ahead of extras.
  return hits.slice(0, limit);
}

// Resolve a friendly label for any IANA id (falls back to a prettified name).
export function timezoneLabel(id: string): string {
  return CURATED_TIMEZONES.find((t) => t.id === id)?.label ?? prettifyIana(id);
}
