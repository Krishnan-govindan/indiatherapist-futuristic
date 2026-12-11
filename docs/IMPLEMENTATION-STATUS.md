# Implementation Status

**Phase 1 (frontend-only demonstration): complete.** Clean TypeScript build, no
console errors, all three experiences reachable and responsive.

## Done
- ✅ Project scaffold: Vite 6 + React 18 + TS + Tailwind v3 + Zustand + Router (HashRouter).
- ✅ Design system (`ui.tsx`, `kit.tsx`), light/dark, reduced-motion, demo ribbon, crisis banner, toasts.
- ✅ Mock engine: 500 seeded therapists, timezone-aware availability, transparent search & matching, simulated payments, demo control panel.
- ✅ **Public site:** Home, Marketplace, Therapist profile, Services, How it works, About, Join as therapist, Resources, Legal, Urgent help, 404.
- ✅ **Auth:** Login, Register (email/phone/Google), Verify email/phone, Forgot/Reset password, Accept policies.
- ✅ **Client app:** Onboarding, Home, Explore, Matching, Compare, Saved, Booking, Checkout, Payment result, Confirmation, Sessions, Session detail, Reschedule, Cancel, Waiting room, Video, Review, Messages, Notifications, Payments, Support, Settings.
- ✅ **Therapist app:** Register, Onboarding, Application status, Dashboard, Calendar, Availability, Appointments + detail, Clients, Messages, Public profile, Services & pricing, Reviews, Earnings, Payouts, Verification, Notifications, Settings, Support.
- ✅ **Admin portal:** Overview, Applications + detail, Verification pipeline, Therapists, Clients, Appointments, Payments, Refunds, Payouts, Reviews (moderation), Complaints & safety, Support, Categories, Pricing, Commissions, Content, Acquisition, Analytics, Policies, Permissions, Audit logs, Settings.
- ✅ Docs (this folder) and GitHub Pages deployment.

## Simulated (intentionally, Phase 1)
- Authentication, OTP, payments/refunds/payouts, video, messaging, document verification, data export/delete — all client-side simulations with clear labels.
- OTP demo code: **123456**. Coupon demo code: **WELCOME10**.

## Known limitations
- No persistence of records across reloads beyond safe preferences (by design); "Reset demo" restores seed data.
- Charts and tables use representative synthetic data.
- Single bundle (~155 KB gzip); route-based code-splitting is a straightforward future optimization.

## Phase 1.1 — Functional gap audit & refinement (complete)

> Audit and targeted corrections per the Phase 1.1 spec. No rebuild, no backend,
> existing design/architecture preserved. See
> [FUNCTIONAL-GAP-AUDIT.md](./FUNCTIONAL-GAP-AUDIT.md),
> [TIMEZONE-ARCHITECTURE.md](./TIMEZONE-ARCHITECTURE.md) and
> [TEST-RESULTS.md](./TEST-RESULTS.md).

### Missing functionality completed
- ✅ **Global timezone management** — single source of truth (`timezone` +
  `timezoneManual`), first-visit auto-detection via `Intl`, searchable IANA
  selector (`region.tsx`, `timezones.ts`) beside the currency control in the
  public header, dashboards, booking, checkout, confirmation and settings.
- ✅ **UTC instants + client-local date grouping** — slots group under the
  client's local calendar date (cross-date), DST handled via `Intl` zone ids.
- ✅ **Per-therapist reviews** (`reviews.ts`) — own dataset, distribution that
  backs the headline (average now derived from the distribution), filter/sort/
  paging, verified-session submission with consent, admin moderation syncing
  profile/cards/aggregates.
- ✅ **Therapist profile completeness** meter; availability config in shared store
  with client-availability preview.
- ✅ **Shared cross-role state** — unified `appointments`, `payments`, `refunds`,
  `reviews`, `notifications`; client booking appears in therapist + admin views.
- ✅ **Historical currency** — receipts keep their original transaction currency.
- ✅ **Notifications** — audience-scoped for client vs therapist, deep-linked.
- ✅ **Login redirect** preserves booking intent.

### Existing functionality corrected
- Reviews were generic/contradictory → now per-therapist and internally consistent.
- Availability/search now use the **client's** timezone, not IST/server.
- Admin review Approve/Reject/Remove now mutate the shared store (were toasts).
- Payments/notifications/settings read live store data, not static mock arrays.

### Verified
- `npx tsc --noEmit` ✅ · `npx vite build` ✅ (163 KB gzip) · no console errors.
- Browser-verified: region menu, timezone persistence, cross-date booking,
  per-therapist reviews, per-service pricing. (Full matrix in TEST-RESULTS.md.)

## Next steps
See [FUTURE-INTEGRATIONS.md](./FUTURE-INTEGRATIONS.md) for the backend, payments,
video, verification, compliance, and native-mobile roadmap.
