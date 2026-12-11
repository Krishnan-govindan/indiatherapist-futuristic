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

## Next steps
See [FUTURE-INTEGRATIONS.md](./FUTURE-INTEGRATIONS.md) for the backend, payments,
video, verification, compliance, and native-mobile roadmap.
