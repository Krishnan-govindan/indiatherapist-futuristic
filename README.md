# India Therapist 2.0 — Frontend (Demonstration)

A culturally-aware mental health marketplace connecting people in India and the
global Indian diaspora (NRIs) with qualified Indian therapists who understand
their language, family dynamics and cultural context.

**This repository is a frontend-only demonstration.** Every therapist, booking,
payment, message and verification is **simulated with mock data** — there is no
backend, no real payments, and no real personal data. A persistent
"Demonstration environment" ribbon makes this clear on every screen.

> ⚠️ **Not a medical or emergency service.** This is a product prototype. For a
> real crisis, contact local emergency services or a crisis helpline (see the
> in-app *Urgent Help* page).

---

## ✨ Live demo

**Public URL:** https://krishnan-govindan.github.io/indiatherapist-futuristic/

Use the floating **Demo controls** panel (bottom-left) to:

- Switch role — **Client**, **Therapist**, or **Admin** — to explore all three experiences
- Change **country & currency** (affects pricing and timezone handling)
- Choose a **payment scenario** (success / failed / pending / cancelled) before checkout
- Toggle **light / dark** theme
- **Reset** all demo data to its original state

---

## 🧭 The three experiences

| Experience | Who it's for | Highlights |
|---|---|---|
| **Client** | People seeking therapy | Guided matching, marketplace search, timezone-aware booking, simulated checkout, video waiting-room & session, sessions, messages, reviews, payments, settings |
| **Therapist** | Mental-health professionals | Application & credential upload, profile builder, calendar & availability, appointments, clients, earnings & payouts, reviews, verification center |
| **Admin** | Platform operators | Verification pipeline, therapist/client directories, appointments, payments/refunds/payouts, commissions, review moderation, complaints & safety, support, content, policies, acquisition analytics, audit logs, roles & permissions |

---

## 🛠️ Tech stack

- **Vite 6** + **React 18** + **TypeScript**
- **Tailwind CSS v3** (custom palette & design tokens, light/dark)
- **Zustand** (state, with a privacy-conscious `persist` that never stores health info, messages, or payments)
- **React Router v6** (`HashRouter` — safe deep links on GitHub Pages)
- **lucide-react** icons, custom SVG charts (no chart dependency)
- No backend. Deterministic mock engine: seeded PRNG generates 500 therapists; timezone math via the `Intl` API; natural-language search and matching are transparent and rule-based (no real AI).

---

## 🚀 Run locally

```bash
npm install
npm run dev      # http://localhost:5173/indiatherapist-futuristic/
```

Build & preview the production bundle:

```bash
npm run build
npm run preview
```

Deploy to GitHub Pages (pushes `dist/` to the `gh-pages` branch):

```bash
npm run deploy
```

---

## 📚 Documentation

See the [`docs/`](./docs) folder:

- [Product Requirements](./docs/PRODUCT-REQUIREMENTS.md)
- [Frontend Architecture](./docs/FRONTEND-ARCHITECTURE.md)
- [Screen Inventory](./docs/SCREEN-INVENTORY.md)
- [User Flows](./docs/USER-FLOWS.md)
- [Design System](./docs/DESIGN-SYSTEM.md)
- [Future Integrations](./docs/FUTURE-INTEGRATIONS.md)
- [Implementation Status](./docs/IMPLEMENTATION-STATUS.md)

---

## 🔒 Safety & ethics by design

- Simulation is never presented as genuine — the demo ribbon is always visible.
- Crisis resources are one tap away across the product.
- Supportive, non-clinical language; never diagnoses or claims a "best" therapist.
- Matching is transparent (shows *why* a therapist is suggested).
- Privacy-first state: sensitive data is never persisted to local storage.
- Jurisdiction-aware eligibility warnings before booking.
- Restricted, audit-logged admin workflows for sensitive cases.
