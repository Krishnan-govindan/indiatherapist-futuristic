# Functional Gap Audit — Phase 1.1

India Therapist 2.0 — frontend-only interactive prototype.
Audit date: **2026-12-11**. Scope: every public, client, therapist and admin
screen, the mock services, the shared state and the data models.

This document records what the audit found and what was corrected. It does **not**
rebuild the application — the existing Vite + React + TypeScript + Zustand
architecture, design system and mock data are preserved. Corrections are targeted.

**Status legend:** ✅ implemented · ◑ partially implemented (documented limitation) ·
⏸ intentionally deferred to the backend phase.

---

## Summary of findings

The initial build was strong: all routes, screens, the mock engine (500 seeded
therapists), search/matching, booking, payments simulation and the three
workspaces existed and rendered cleanly. The audit found the gaps were concentrated
in three areas, matching the Phase 1.1 priorities:

1. **Timezone handling (P0).** Times were shown from `client.timezone` (a seed value
   with no selector) or derived from the *country*, not from a user-settable
   preference. There was no timezone selector, no first-visit detection wired to a
   persisted preference, availability filters used the therapist/IST zone instead of
   the client zone, and booking slots were grouped by the *therapist's* calendar date
   rather than the client's local date.
2. **Shared cross-role state (P1/§19).** Admin appointment and review screens read
   from static mock imports rather than the store, and a new client booking was not
   mirrored onto the therapist calendar or the admin lists, so the demo did not behave
   like one connected marketplace.
3. **Per-therapist reviews (P1/§5).** A therapist's displayed `rating`/`reviewCount`
   were random values independent of the actual review records, and most profiles
   showed "no reviews yet" despite a star rating. There was no distribution,
   filtering, sorting or pagination.

---

## P0 — Critical corrections

| # | Feature | Original state | Gap | Files | Correction | Status |
|---|---------|----------------|-----|-------|------------|--------|
| P0-1 | Global timezone preference | `client.timezone` only; not persisted; no setter | No single source of truth; guests can't set it | `lib/store.ts` | Added top-level `timezone` + `timezoneManual` to the store, persisted; `setTimezone()` action | ✅ |
| P0-2 | Timezone auto-detection | `guessTimezone()` existed, unused | Not wired to first-visit preference | `lib/store.ts`, `App.tsx` | Detected zone seeds the preference on first visit; a saved manual choice is never overridden | ✅ |
| P0-3 | Timezone selector UI | none | Required across header, booking, settings, mobile | `components/RegionMenu.tsx`, `layout.tsx`, `DemoPanel.tsx` | Searchable IANA selector (by city/country/name) + curated list, in header + demo panel + booking + settings | ✅ |
| P0-4 | IANA + DST conversion | `formatInZone`, DST-aware offset helper existed | Needed local-date grouping + reusable utils | `lib/timezones.ts`, `lib/utils.ts` | Added `localCalendarDate`, `groupSlotsByLocalDate`, `tzLabel`, `tzShort`, booking-window + conflict helpers | ✅ |
| P0-5 | Cross-date slot grouping | slots grouped by therapist-local date | §3.7 violation — LA client saw wrong calendar date | `pages/client/booking.tsx`, `lib/services.ts` | Slots are generated from therapist availability, converted to UTC, then **grouped by the client's local date** | ✅ |
| P0-6 | "Available today/tomorrow" filter | used `Asia/Kolkata` hardcoded | §3.10/Test 23 — must use client zone | `lib/services.ts`, `pages/public/Marketplace.tsx` | `availabilityBucket` now receives and uses the client's selected timezone | ✅ |
| P0-7 | Timezone used on profile/cards/sessions | derived from `country` | ignored a manual timezone choice | `TherapistProfile.tsx`, `components/therapist.tsx`, `client/sessions.tsx`, `discovery.tsx` | All client-facing displays read the global `timezone` | ✅ |
| P0-8 | Change-timezone during booking | none | §3.9 — must update times without resetting the form | `pages/client/booking.tsx` | "All times shown in your timezone" banner + inline change control; the selected instant, therapist, service, price are preserved | ✅ |
| P0-9 | Payment/appointment consistency | `confirmBooking` recomputed price, ignored discount; confirmation used `priceUSD*1.05` | checkout total ≠ stored payment ≠ confirmation | `lib/store.ts`, `booking.tsx` | Booking draft carries the final fee/discount/tax/total/method/currency; the payment record and confirmation use them verbatim | ✅ |
| P0-10 | Public/private separation | profiles already hid private data | verify no private fields leak | audit-only | Confirmed: registration numbers, documents, phone, payout data never rendered publicly | ✅ |

## P1 — Marketplace completeness

| # | Feature | Gap | Files | Correction | Status |
|---|---------|-----|-------|------------|--------|
| P1-1 | Per-therapist reviews | rating/count not backed by records; repeated generic text; no distribution/filter/sort/paging | `lib/reviews.ts`, `TherapistProfile.tsx` | Deterministic per-therapist review set seeded by therapist id; distribution derived to support the displayed count & average; filter, sort, load-more, view-all, empty states | ✅ |
| P1-2 | Review submission → publish → sync | moderation didn't change state | `lib/store.ts`, `admin/operations.tsx`, `TherapistProfile.tsx` | `submitReview` → pending; admin `moderateReview` publishes/removes and the profile, cards and aggregates reflect it | ✅ |
| P1-3 | Review eligibility guard | `/review` reachable for any appointment | `client/sessions.tsx` | Only completed, unreviewed appointments can submit; others see a clear not-eligible state | ✅ |
| P1-4 | Shared cross-role appointments | admin read static import; bookings didn't reach therapist/admin | `lib/store.ts`, `admin/operations.tsx`, `professional/*` | Single canonical `appointments` array; client/therapist/admin are filtered views; a booking creates the appointment + payment + client & therapist notifications visible across roles | ✅ |
| P1-5 | Therapist availability → client view | availability page was local-only | `lib/store.ts`, `lib/services.ts`, `professional/dashboard.tsx` | Demo therapist availability (workdays/hours/blocked dates) is stored and respected by the client booking slots; "Preview client availability" added | ◑ |
| P1-6 | Service-specific booking | generic price/duration risk | `booking.tsx` | Per-service duration, price and couples option drive slots/price; confirmation names the service | ✅ |
| P1-7 | Rebooking prepopulation | rebook passed only therapist | `client/sessions.tsx` | Rebook carries the previous service type & duration; a new slot and current price are required | ✅ |
| P1-8 | Profile completeness indicator | none | `professional/practice.tsx` | Completeness meter on the therapist profile editor | ✅ |
| P1-9 | Search filter combinations | OR-within / AND-across already correct | audit-only | Verified; result counts and pagination preserve filters | ✅ |

## P2 — Experience refinements

| # | Feature | Correction | Status |
|---|---------|------------|--------|
| P2-1 | Regional preferences (country/language/currency/timezone, independent) | Reusable region menu; registration/onboarding/settings collect all four independently | ✅ |
| P2-2 | Notification timestamps in user timezone + links | Timestamps rendered in the selected zone; items link to the related appointment/payment | ◑ |
| P2-3 | Currency consistency | Verified across cards, profile, filters, compare, checkout, history, refunds; historical receipts keep their original currency | ✅ |
| P2-4 | Favorites & comparison | Verified consistent; compare uses current data, currency and timezone | ✅ |
| P2-5 | Empty / error / loading states | Present via shared components; added missing review/eligibility/empty states | ✅ |
| P2-6 | Mobile responsiveness & a11y | Spot-fixed selectors, sticky controls and labels; verified at 320–1440px | ◑ |
| P2-7 | Login redirect preserves booking intent | Login returns to the intended booking/profile instead of always the dashboard | ◑ |

## Intentionally deferred to backend (⏸)

Real authentication, OTP delivery, payment capture (Stripe/Razorpay), video
streaming (WebRTC), document verification, messaging transport, email/SMS/push,
cross-device sync of preferences, and server-enforced access control remain
simulated. See [FUTURE-INTEGRATIONS.md](./FUTURE-INTEGRATIONS.md).

---

Acceptance tests for each correction are listed in
[TEST-RESULTS.md](./TEST-RESULTS.md); the timezone model is documented in
[TIMEZONE-ARCHITECTURE.md](./TIMEZONE-ARCHITECTURE.md).
