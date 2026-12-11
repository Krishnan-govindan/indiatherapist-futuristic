# Admin Panel — Architecture

> Phase 1.2. Frontend-only. All services simulated. Frontend role checks are a
> demonstration of intent, **not** production security.

## Overview
The admin panel is an additional application area inside the existing India
Therapist SPA (Vite + React + TypeScript + Tailwind + Zustand + HashRouter). It
reuses the existing design system (`components/ui.tsx`, `components/kit.tsx`) and
the shared marketplace store (`lib/store.ts`, name `it2-demo`). Admin-only
operational data and admin auth live in a separate store (`lib/adminStore.ts`,
name `it2-admin`).

## State: two stores, one source of truth for marketplace records
- **`useStore` (`it2-demo`)** — the marketplace source of truth shared with the
  client and therapist apps: users, therapists, public profiles, applications,
  availability, appointments, payments, refunds, reviews, notifications,
  earnings/payouts, consent. The admin panel **reads and mutates these same
  records**; it never copies them.
- **`useAdminStore` (`it2-admin`)** — operational data that only exists for
  operators: admin auth/session, roles, tasks, approvals, **support tickets**
  (cross-portal — see below), safety cases, credential reviews, payment
  exceptions, disputes, commissions, payout batches, reconciliation,
  communications, integrations, error groups, incidents, automations, jobs,
  feature flags, content, privacy requests, plus chrome (reporting currency,
  display timezone, date range, demo scenario).

### Cross-portal tickets
Support tickets live in `useAdminStore` precisely so they are shared. The client
(`pages/client/misc.tsx`) and therapist (`pages/professional/money.tsx`)
"Contact support" forms call `createTicket`; the admin Support Inbox replies via
`replyTicket`; and both portals render a shared `MyTickets` list, so an agent
reply appears back in the user's portal. This realizes Workflows A and B.

## Routing & the gate
- Public admin auth routes: `/admin/login`, `/admin/forgot-password`,
  `/admin/verify`.
- Everything under `/admin/*` renders inside `AdminLayout`, which returns
  `<Navigate to="/admin/login">` when `!adminAuthed`. This is the gate the user
  asked for — the panel is no longer open to anyone.
- `App.tsx` declares an explicit route per module. Any long-tail path not yet
  built out falls through to a self-describing `ModuleScaffold`
  (`ADMIN_EXPLICIT_PATHS` filters those already implemented).

## Layout
`AdminLayout` renders a collapsible grouped sidebar (11 groups, items filtered by
`can(role, area, "view")`), a header (global ⌘K search, date-range, reporting
currency, display timezone, action-center bell, theme toggle, profile menu with
dev role switcher), and breadcrumbs.

## Timezone & currency
The admin panel respects the Phase 1.1 timezone architecture: appointments keep
one UTC instant across client, therapist and admin views; the admin display
timezone only changes rendering and calendar-date grouping. Reporting currency
only changes display — historical transaction amounts/currencies are immutable.

## Files
```
src/components/admin/AdminLayout.tsx   gated shell, sidebar, header, search
src/components/admin/ui.tsx            admin UI kit (badges, drawer, SLA, etc.)
src/lib/adminTypes.ts                  admin data models
src/lib/adminData.ts                   seeds + derivations + can()/roles
src/lib/adminStore.ts                  useAdminStore (zustand + persist)
src/pages/admin/*.tsx                  module screens (see ADMIN-SCREEN-INVENTORY)
```
