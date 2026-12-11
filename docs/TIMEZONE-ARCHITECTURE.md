# Timezone Architecture — India Therapist 2.0

> Phase 1.1 deliverable (spec §3, §27). This document describes how the
> frontend demonstration models timezones so that an international marketplace
> behaves correctly for clients in any region while therapists schedule in their
> own local time. No backend is involved; all state is held in the shared Zustand
> store and persisted locally for safe demo preferences only.

## 1. Single source of truth

The client's display timezone lives in **one** place: `timezone` in the global
store (`src/lib/store.ts`), alongside `timezoneManual` (a boolean that records
whether the user has explicitly chosen it).

```
timezone: string            // IANA id, e.g. "America/Los_Angeles"
timezoneManual: boolean     // true once the user picks a zone by hand
setTimezone(tz, manual=true) // the only mutator; also syncs client.timezone
```

Every screen reads `timezone` from the store — there are no per-screen timezone
variables. `setTimezone` is the single mutator and additionally mirrors the value
onto `client.preferences.timezone` so onboarding/matching stay in step.

Persisted keys (privacy-conscious `partialize`): `theme, role, country,
currency, timezone, timezoneManual, authed`. The preference therefore survives
navigation, refresh, booking, checkout and simulated logout/login.

Cross-device account sync is intentionally **not** implemented (it requires a
backend) and is documented in [`FUTURE-INTEGRATIONS.md`](FUTURE-INTEGRATIONS.md).

## 2. Automatic detection (first visit only)

`src/App.tsx` runs a one-time effect on mount:

```ts
if (!timezoneManual) {
  const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
  setTimezone(detected || "Asia/Kolkata", /* manual */ false);
}
```

- Uses the browser's own timezone — **no** location permission, **no** IP lookup.
- If detection fails, falls back to `Asia/Kolkata` and the user can change it.
- A previously saved **manual** preference is never overridden (`timezoneManual`
  guards the effect).

## 3. IANA identifiers (not fixed offsets)

All conversion uses IANA zone ids and `Intl.DateTimeFormat`, so daylight saving
is handled by the platform's tz database rather than hard-coded offsets. We never
assume Pacific = UTC‑8 or Eastern = UTC‑5.

`src/lib/timezones.ts` provides the selector data:

- `CURATED_TIMEZONES` — 19 human-labelled markets (India — Kolkata (IST),
  United States — Los Angeles (Pacific Time), …) with search keywords.
- `allTimezones()` — the full IANA list via `Intl.supportedValuesOf('timeZone')`
  with a graceful fallback list, cached.
- `searchTimezones(query)` — searchable by city, country or zone name.
- `timezoneLabel(id)` / `prettifyIana(id)` — display helpers.

The `TimezoneSelect` / `RegionMenu` components (`src/components/region.tsx`)
expose this everywhere a currency selector appears.

## 4. Representation: store UTC, convert on render

- Appointment **instants** are stored as UTC ISO timestamps on the appointment
  record (`startsAt` / `endsAt`). This is the immutable source of truth.
- Display conversion happens **only at render time** via shared utilities in
  `src/lib/utils.ts`:
  - `formatDateInZone(iso, tz)` / `formatTimeInZone`, `tzAbbrev(iso, tz)`
  - `localCalendarDate(iso, tz)` — the `YYYY-MM-DD` the instant falls on *in tz*
  - `localDateHeading(iso, tz)` — human heading ("Sun 13 Dec")
  - `groupSlotsByLocalDate(slots, tz)` — groups instants under the client's local
    calendar date
  - `withinBookingWindow`, `appointmentsOverlap`, duration helpers
- `guessTimezone()` remains for detection fallback.

Changing the display timezone **never** mutates a stored instant — only how it is
rendered.

## 5. Therapist scheduling timezone (recurring rules)

Recurring availability is defined in the **therapist's** scheduling timezone
(default `Asia/Kolkata`, configurable). The therapist availability config lives in
the store:

```
TherapistAvailabilityConfig {
  workdays[], workStart, workEnd, buffer,
  minNoticeHours, horizonDays, blocked[], acceptingNewClients
}
```

Availability **rules** (weekly working hours) are kept separate from individual
appointment **instants**. `getSlots(...)` (`src/lib/services.ts`) generates
concrete candidate instants from the therapist's local rules, then those instants
are converted to UTC and only converted again to the client's zone for display.

Changing a therapist's scheduling timezone affects **future** recurring
availability only; existing confirmed appointments retain their original instant
(the UTC timestamp is untouched). The therapist UI explains and confirms this.

## 6. Client-local date grouping (cross-date booking)

A slot is grouped by the **client's** local calendar date, not the therapist's.

> Example: therapist offers **Dec 14, 10:00 AM IST**.
> - Los Angeles (PST): **Dec 13, 8:30 PM**
> - New York (EST): **Dec 13, 11:30 PM**
>
> The LA client sees that slot under **Dec 13**, not Dec 14.

This is implemented by `groupSlotsByLocalDate(slots, clientTz)` and is visible in
the booking date rail (verified live: a Kolkata-afternoon slot appears as an
early-morning LA time under the correct LA date).

## 7. Daylight saving

Because conversion goes through `Intl.DateTimeFormat` with the zone id, DST is
automatic:

- 10:00 AM IST → 8:30 PM **previous day** in LA during PST, 9:30 PM during PDT.
- `tzAbbrev` reports PST/PDT/EST/EDT/GMT/BST etc. from the actual instant.

Invalid/ambiguous local times around transitions are avoided because we never
construct a "wall-clock recurring instant" and treat it as absolute — instants are
always anchored in UTC.

## 8. Consistency across the application

The shared utilities and the single `timezone` source are used by: therapist
listing & profile availability, search "Available today/tomorrow" filters (client
tz, via `searchTherapists({ clientTimezone })`), earliest-available, booking,
checkout, confirmation, upcoming/completed sessions, reschedule, cancellation,
rebooking, notifications timestamps, the video waiting-room countdown (computed
from the real instant regardless of display zone), the therapist calendar and the
admin appointment list.

## 9. Reusable utilities (summary)

| Concern | Utility | File |
|---|---|---|
| Device detection | `guessTimezone`, `Intl…resolvedOptions().timeZone` | utils.ts / App.tsx |
| Zone search/labels | `searchTimezones`, `timezoneLabel`, `CURATED_TIMEZONES` | timezones.ts |
| Display formatting | `formatDateInZone`, `formatTimeInZone`, `tzAbbrev` | utils.ts |
| Local date grouping | `localCalendarDate`, `localDateHeading`, `groupSlotsByLocalDate` | utils.ts |
| Booking window | `withinBookingWindow` | utils.ts |
| Conflict detection | `appointmentsOverlap` | utils.ts |
| Slot generation | `getSlots(..., override)` | services.ts |
| Preference state | `timezone`, `timezoneManual`, `setTimezone` | store.ts |
