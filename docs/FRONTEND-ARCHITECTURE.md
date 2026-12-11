# Frontend Architecture

## Stack
- **Build:** Vite 6 (`base: "/indiatherapist-futuristic/"` for project Pages).
- **UI:** React 18 + TypeScript, Tailwind CSS v3.
- **Routing:** React Router v6 with **HashRouter** (deep links survive GitHub Pages with no server rewrites).
- **State:** Zustand with a `persist` middleware whose `partialize` stores **only** theme, role, country, currency, and auth flag — never health info, messages, certificates, or payments.
- **Icons/charts:** lucide-react; charts are hand-rolled SVG (no chart library).

## Directory layout
```
src/
  main.tsx              # HashRouter + App + global CSS
  App.tsx               # Route table for public / auth / client / professional / admin
  index.css             # Tailwind layers + CSS variables (light/dark) + utilities
  lib/
    types.ts            # All shared data models (contracts for future backend)
    taxonomy.ts         # Concerns, approaches, languages, countries, currencies, crisis resources
    utils.ts            # Currency, Intl timezone formatting, dates, misc helpers
    mockData.ts         # Seeded generation of therapists, clients, appointments, payments, etc.
    services.ts         # Simulated search, matching, slots, payments (async with latency)
    store.ts            # Zustand store + actions (booking lifecycle, messaging, toasts, reset)
  components/
    ui.tsx              # Primitive design-system components (Button, Card, Modal, ...)
    common.tsx          # Logo, DemoRibbon, CrisisBanner, Toasts
    layout.tsx          # Public header/footer, DashboardShell
    shells.tsx          # Client/Therapist/Admin nav shells
    kit.tsx             # Dashboard kit (StatCard, charts, DataTable)
    therapist.tsx       # TherapistCard, CompareBar, credential badges
    search.tsx          # Search bar with autocomplete + NL interpretation hint
    formkit.tsx         # OTP, password strength, consent, document upload (mock)
    DemoPanel.tsx       # Role/country/currency/scenario/theme/reset controls
  pages/
    public/             # Home, Marketplace, TherapistProfile, marketing, legal
    auth.tsx            # Login, Register, Verify*, Forgot/Reset, AcceptPolicies
    client/             # Onboarding, discovery, booking, sessions, misc (barrel index.ts)
    professional/       # register, dashboard, practice, money (barrel index.ts)
    admin/              # overview, verification, people, operations, finance, config (barrel index.ts)
```

## Mock engine (no backend)
- **Determinism:** a `mulberry32` seeded PRNG generates 500 therapists so results are stable across reloads.
- **Timezones:** real `Intl.DateTimeFormat` math converts therapist-local availability to the viewer's timezone; booking respects buffers, a 2-hour minimum notice, and a 60-day horizon.
- **Search & matching:** `services.ts` interprets queries with transparent rules and scores matches with human-readable reasons — **no real AI**.
- **Payments:** `simulatePayment(scenario)` returns success/failed/pending/cancelled; checkout prevents duplicate confirmations.
- **Latency:** `simulateNetwork` adds realistic delays so skeletons and loading states are exercised.

## Rendering & performance
- Single-page app; route-level components are lightweight and data comes from in-memory mock stores.
- Custom SVG charts avoid a heavy charting dependency.
- Images use DiceBear-generated avatars with initials fallback.

## Accessibility & theming
- CSS variables drive light/dark; `prefers-reduced-motion` is respected.
- Semantic landmarks, focus styles, keyboard-navigable controls, and AA-intent contrast.
