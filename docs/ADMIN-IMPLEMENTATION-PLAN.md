# Admin Panel — Implementation Plan (Phase 1.2)

> How the India Therapist **Admin Panel** integrates with the existing
> frontend-only demonstration. No backend, no real services — everything is
> simulated and clearly labelled. The existing client and therapist apps are
> reused, not rebuilt.

## 1. What already exists (inspection)

- **Routing** — `src/App.tsx`, HashRouter. Existing admin tree at `/admin/*`
  behind `AdminShell` (flat nav), reachable by anyone (the gap this phase fixes).
- **State** — `src/lib/store.ts` (`useStore`, Zustand + persist). Already the
  shared source of truth for `appointments`, `payments`, `refunds`, `reviews`,
  `notifications`, `conversations` with cross-role selectors.
- **Models** — `src/lib/types.ts`: User, Client/Therapist profiles, Appointment,
  Payment, Refund, Payout, Review, SupportTicket, SafetyReport, ConsentRecord,
  PolicyVersion, AuditEvent, VerificationResult/Decision, TherapistApplication,
  AcquisitionEvent, SessionPackage.
- **Mock data** — `src/lib/mockData.ts`: 500 therapists, CLIENTS, appointments,
  payments, refunds, payouts, 24 applications, support tickets, safety reports,
  funnels, audit events, policies, ADMIN_METRICS, commission %.
- **Design system** — `src/components/ui.tsx` (Button, Card, Badge, Tabs, Modal,
  ConfirmDialog, Field, Input, Select, Switch, StatusIndicator, Skeleton, Empty/
  ErrorState…) and `src/components/kit.tsx` (StatCard, DataTable, BarChart,
  LineChart, Donut, InfoRow, CardSection, PageTitle).
- **Existing admin pages** — overview / verification / people / operations /
  finance / config (thin but functional). These are **kept and reused** under the
  new gated layout.

## 2. Integration approach

- **Gate** `/admin` behind a dedicated, simulated admin login (`/admin/login`,
  `/admin/forgot-password`, `/admin/verify`). Fixes "anyone can access". Admin
  auth + role live in a new `useAdminStore`, separate from client/therapist auth.
- **New admin-only store** (`src/lib/adminStore.ts`) holds operational data that
  doesn't belong in the portals: tasks, approvals, complaints/safety cases,
  credential reviews, payment exceptions, disputes, payout batches, commission
  rules, reconciliation, communication templates/events, error groups, incidents,
  integration health, automations, scheduled jobs, feature flags, privacy
  requests, admin team, content records.
- **Shared records stay in `useStore`** (appointments, payments, refunds, reviews,
  notifications). Admin reads/writes them there so every change reflects in the
  client/therapist portals (spec §59).
- **Support tickets become cross-portal**: held in `useAdminStore`, created from
  client/therapist "Report a problem", visible+answerable in the admin inbox, with
  replies flowing back to the originating portal (Workflows A & B).
- **New layout** `AdminLayout` (grouped collapsible sidebar, rich header with
  global search, date range, display timezone, reporting currency, admin role
  switcher, notifications, profile menu, breadcrumbs) — does **not** touch the
  client/therapist `DashboardShell`.
- **Reusable admin components** (`src/components/admin/ui.tsx`): AdminMetricCard,
  StatusBadge, PriorityBadge, DetailDrawer, RecordTimeline, FilterBar, ExportMenu,
  SlaPill, etc. — built on the existing design system.

## 3. Build stages (spec §66)

- **A — Foundation**: admin models, mock data + role matrix, `useAdminStore`,
  admin auth + guard, `AdminLayout` + grouped nav, reusable components, full route
  tree, Command Center, Action Center.
- **B — Marketplace admin**: clients, therapists, applications, verification,
  credential renewals, marketplace config (services/specialties/categories/
  languages/countries/eligibility).
- **C — Operations & support**: appointments, calendar, live sessions, resched/
  cancellations/no-shows/incidents, unified support inbox (3-panel) + SLA,
  complaints & safety, privacy requests, knowledge base.
- **D — Finance**: finance overview, transactions, exceptions, refunds, disputes,
  earnings, payouts, commissions, invoices, reconciliation, reports.
- **E — Communications**: email center + templates, SMS/WhatsApp, push, in-app,
  logs, delivery failures; cross-portal support conversations.
- **F — Business/platform**: reviews moderation, acquisition + business analytics,
  content, system health, errors, incidents, automations, scheduled jobs, feature
  flags, maintenance.
- **G — Governance**: team, roles & permissions, approvals, audit logs, policies &
  consent, data management, settings.
- **H — QA**: cross-portal workflows, finance/timezone/currency, privacy &
  permission checks, responsive, regression; docs.

## 4. Roles (spec §6)

Super Admin · Operations Manager · Support Agent · Onboarding Specialist ·
Credential Verifier · Finance Manager · Clinical Safety Reviewer · Marketing
Manager · Content Manager · Technical Admin · Read-Only Analyst. Granular
permissions (view/create/edit/approve/reject/refund/payouts/export/configure/
manage-access). **Frontend permissions are demo-only, not production security.**

## 5. Guardrails

Simulated everything. No confidential clinical data in admin search, logs, support
inbox or exports. No watching/listening to sessions. Sensitive actions require a
reason + confirmation; configurable approvals for high-value finance/security.
Historical transaction currency/amount immutable. Reporting conversions shown
separately. See [ADMIN-FUTURE-INTEGRATIONS.md](ADMIN-FUTURE-INTEGRATIONS.md).
