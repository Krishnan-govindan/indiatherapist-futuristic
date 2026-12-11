# Product Requirements — India Therapist 2.0

## Vision
A culturally-aware mental health marketplace that connects Indians and the
Indian diaspora (NRIs) with qualified Indian therapists who understand their
language, culture, and family context. Phase 1 is a **frontend-only**,
fully-simulated demonstration of the complete product surface.

## Goals
1. Demonstrate the **entire product** across three experiences (client, therapist, admin) without a backend.
2. Reduce the friction and stigma of finding culturally-appropriate care.
3. Make **trust** legible: credential verification, transparent matching, honest reviews.
4. Be **global-but-Indian**: multi-country, multi-currency, multi-timezone, multi-language.
5. Be **safe and ethical** by design — never present simulation as real, always surface crisis help.

## Non-goals (Phase 1)
- Real authentication, payments, video, messaging, or persistence.
- Real AI. "Matching" and "natural-language search" are deterministic and transparent.
- Native mobile apps (the web app is fully responsive; native is future work).

## Primary personas
- **Ananya (Client, NRI in the US):** wants a Hindi/English therapist who understands NRI family pressure, in her timezone and budget.
- **Dr. Malhotra (Therapist, India):** wants to reach diaspora clients, manage availability, and get paid reliably.
- **Platform operators (Admins):** verification reviewers, finance, support, and a super-admin.

## Core requirements
- **Discovery:** search, filter, sort; guided preference-based matching with visible reasons; compare up to 3.
- **Booking:** timezone-aware slots, buffers, min-notice, booking horizon; simulated slot-conflict handling; simulated checkout with multiple scenarios and duplicate-payment prevention.
- **Sessions:** confirmation, reminders, reschedule/cancel with policy-aware refunds, waiting room, simulated video, post-session review with moderation.
- **Therapist ops:** application + credential upload, verification pipeline, profile/services/availability, appointments, clients, earnings/payouts.
- **Admin ops:** verification, directories, appointments, finance (payments/refunds/payouts/commissions/pricing), moderation, complaints & safety, support, content, policies, analytics, acquisition, audit logs, roles & permissions.
- **Cross-cutting:** light/dark, WCAG 2.2 AA intent, reduced-motion, i18n-ready taxonomy, currency conversion (demo FX), consent management, demo control panel.

## Success criteria (for the demo)
- All listed screens exist and are reachable and responsive.
- Flows complete end-to-end with believable mock data.
- Nothing misrepresents simulated activity as genuine.
- Clean TypeScript build; no console errors.
