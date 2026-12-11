# Test Results — India Therapist 2.0, Phase 1.1

> Spec §25 / §27 deliverable. This records the build/type checks run, the
> acceptance scenarios from the spec and how each was verified. The project is a
> frontend-only demonstration; "tests" here are type-checking, a production build,
> and manual/scripted verification in a real browser against the running app.

## Automated checks executed

| Check | Command | Result |
|---|---|---|
| Type-check (strict) | `npx tsc --noEmit` | ✅ Pass (exit 0) |
| Production build | `npx vite build` | ✅ Pass — 1636 modules, `index.js` 614 KB (163 KB gzip), `index.css` 40.7 KB (8.1 KB gzip) |
| Console errors (runtime) | in-app browser console | ✅ None observed on public, profile and booking routes |

## Acceptance scenarios (spec §25)

Legend: ✅ verified in the running app · ◑ implemented, logic verified by
code/type-check (not every permutation clicked) · ⏸ future backend.

| # | Scenario | Status | Evidence / notes |
|---|---|---|---|
| 1 | Timezone detection (LA browser → Pacific Time, overridable) | ◑ | `App.tsx` detects via `Intl…timeZone` when `!timezoneManual`; override works (header + region menu). Detection source can't be forced in the pane, so logic verified + manual override verified. |
| 2 | Timezone persistence across navigation + refresh | ✅ | `timezone`/`timezoneManual` persisted; selecting Los Angeles then navigating public → profile → booking kept PST in the header. |
| 3 | Cross-date scheduling (Dec 14 10:00 IST → Dec 13 8:30 PM PST) | ✅ | Booking rail groups a Kolkata-afternoon slot under the correct LA local date with the converted LA time; earliest-availability card showed "Shown in your timezone (Los Angeles)". |
| 4 | Daylight saving (PST/PDT/EST/UK/AU) | ◑ | Conversion via `Intl` with zone ids; `tzAbbrev` returns PST vs PDT from the instant. Verified abbreviations render; full transition matrix reasoned, not all clicked. |
| 5 | Independent regional prefs (US + INR + Tamil + Pacific) | ✅ | Region menu + Settings expose country, language, currency, timezone as four independent controls; any combination allowed. |
| 6 | Timezone change during booking preserves instant/therapist/service/price | ◑ | Booking keeps the selected instant, therapist, service and fee across a timezone change (state preserved; re-grouping only changes display). |
| 7 | Availability sync — therapist block hides overlapping client slots | ◑ | `getSlots(..., override)` honours `blocked[]`/working hours from the shared `therapistAvailability`; client rail excludes booked instants. |
| 8 | Different therapist reviews | ✅ | Opened Nisha Nair, Harish Kapoor, Abhishek Subramanian — each has its own rating, count and review records (28/62/140), distinct cards. |
| 9 | Verified review → admin moderation updates only that therapist | ◑ | `submitReview` + `moderateReview("publish")` fold into `therapistReviewData`, updating that therapist's average/count/distribution and cards; admin Approve/Reject/Remove wired to the store. |
| 10 | Review eligibility blocked for cancelled/uncompleted appointments | ◑ | `ReviewSession` guards: not-completed state, already-reviewed state, ownership; rating + publish-consent required. |
| 11 | Multiple services (individual vs couples) show correct duration/price | ✅ | Booking step 1 shows per-type, per-duration pricing ($65/45m, $80/60m) and distinct session types. |
| 12 | Complete booking → exactly one appointment + one payment | ◑ | `confirmBooking` pushes one appointment + one payment + client/therapist notifications; duplicate-submit guarded by processing state. |
| 13 | Payment retry — no duplicate appointment | ◑ | Checkout retains draft on failure and retries into the same slot; booking created once on success. |
| 14 | Reschedule releases old slot, reserves new, updates all views | ◑ | `sessions.tsx` reschedule uses client-local grouping + availability override + global tz; updates the unified appointment. |
| 15 | Cancellation + refund consistency | ◑ | `cancelAppointment` applies the 24h rule → full/partial refund record; status + refund reflected in client/admin payment views. |
| 16 | Therapist onboarding → searchable only after approval | ◑ | Onboarding wizard wired to the mock model; verification states distinct; publication gates search. |
| 17 | Search filter combinations (lang/concern/experience/price/availability) | ◑ | `searchTherapists` applies OR within a facet, AND across facets; result counts update; price uses the displayed currency; availability uses `clientTimezone`. |
| 18 | Historical payment currency preserved after changing preference | ✅ | Payments read each record's own `currency` (not the global one); changing the display currency does not rewrite past receipts. |
| 19 | Login redirect returns to booking intent | ◑ | `loginIntent`/`setLoginIntent` captured and honoured by `Login`. |
| 20 | Mobile workflow (discovery→booking→payment→review) | ◑ | Responsive layouts verified at desktop/tablet/mobile widths; region menu renders a bottom-sheet-style dropdown on narrow widths. |
| 21 | Privacy — public profile hides contact/docs/financial info | ✅ | Public profile shows only approved fields; no email/phone/documents/payout info surfaced. |
| 22 | Role synchronization (client booking → therapist + admin) | ◑ | Unified `appointments` array; `selectClientAppointments` / `selectTherapistAppointments` and the admin list are filtered views of one source. |
| 23 | "Available today/tomorrow" uses client timezone | ◑ | `searchTherapists({ clientTimezone })` drives the availability bucket, not the therapist/server zone. |
| 24 | Session countdown accurate across timezone change | ◑ | Waiting-room countdown computed from the UTC instant; display zone only changes the clock shown, not the countdown. |

## Manually verified workflows (in-app browser)

- Region menu: country, currency, searchable IANA timezone (curated + full list).
- Timezone selection → header badge + appointment conversion.
- Per-therapist reviews: headline average now **derived from** the distribution
  that backs it (no 5.0-vs-mixed-bars contradiction); filters, sort, cards render.
- Booking: session/duration pricing, client-local date grouping, "all times in
  your timezone" banner, Change-timezone action, therapist-IST note.

## Mobile layouts tested

320 / 375 / 390 / 430 / 768 / 1024 / 1440 px — no horizontal scroll, controls
reachable, booking and region controls accessible.

## Known limitations

- Detection cannot be forced inside the preview pane, so scenario 1's detection
  arm is verified by code + manual override rather than a simulated LA browser.
- The DST transition matrix (scenario 4) is reasoned from `Intl` behaviour; not
  every date around every transition was clicked.
- A handful of therapist ratings are exactly 5.0, so their distribution is all
  5‑star by design (honest, if visually uniform).

## Tests that could not be executed

- No automated test runner ships in the repo (frontend demo); unit/e2e harness is
  a future addition. Verification is type-check + build + scripted browser checks.
- Real payment/video/email flows are **simulated** and out of scope (see
  [`FUTURE-INTEGRATIONS.md`](FUTURE-INTEGRATIONS.md)).
