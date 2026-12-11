# Admin Mock Services

Phase 1.2 implements the admin service surface as actions on `useAdminStore`
(plus reads/writes to the shared `useStore`). The spec's named services (§59) map
to these action groups; each is the seam a future backend replaces.

| Spec service | Implemented as |
|---|---|
| AdminAuthService | `login`, `verifyMfa`, `logout`, `setAdminRole` |
| AdminDashboardService | `businessOverview()`, `financeSnapshot()`, `TODAY_OPS` (derived) |
| AdminClientService | reads `useStore` clients/appointments/payments; directory + detail |
| AdminTherapistService | reads `useStore` therapists/profiles; directory + detail |
| AdminApplicationService | shared `applications`; review queue + detail |
| AdminVerificationService | credential reviews, `setCredentialStatus`, renewals |
| AdminAppointmentService | shared `appointments`; calendar, reschedule/cancel/no-show lists |
| LiveOperationsService | derives live session states from `appointments` |
| SupportService | `createTicket`, `replyTicket`, `assignTicket`, `setTicketStatus`, `setTicketPriority`, `escalateTicket`, `rateTicket` |
| SafetyCaseService | `updateSafetyCase` (restricted) |
| FinanceService | `financeSnapshot`, transactions, earnings, reports |
| RefundManagementService | refunds + eligibility (shared `refunds`) |
| PayoutManagementService | `setPayoutBatchStatus`, payouts |
| ReconciliationService | `resolveException`, `resolveReconciliation` |
| CommunicationService | `retryComm`, `saveTemplate`, comm events |
| ReviewModerationService | review moderation (shared `reviews`) |
| MarketplaceConfigurationService | categories, services, countries, pricing, promotions |
| ContentManagementService | `setContentState`, content records |
| ErrorMonitoringService | `setErrorStatus`, error groups |
| IncidentManagementService | `createIncident`, `addIncidentUpdate` |
| AutomationService | `toggleAutomation`, executions |
| ScheduledJobService | `runJob`, `setJobStatus` |
| AdminPermissionService | `can()`, `ADMIN_ROLES` |
| AuditService | audit log entries (append-only, excludes sensitive content) |
| PrivacyRequestService | `updatePrivacyRequest` |

## Source of truth
Marketplace records (users, therapists, applications, appointments, payments,
refunds, reviews, notifications, earnings/payouts, consent) stay in `useStore`.
The admin panel mutates those directly, so an admin action is immediately
visible in the client and therapist portals.

## Demo data (`lib/adminData.ts`)
Seeds + derivations: `ADMIN_ROLES`, `ADMIN_TEAM`, `ADMIN_TASKS`, `APPROVALS`,
`SEED_TICKETS`, `SAFETY_CASES`, `CREDENTIAL_REVIEWS`, `CREDENTIAL_RENEWALS`,
`PAYMENT_EXCEPTIONS`, `DISPUTES`, `COMMISSION_RULES`, `PAYOUT_BATCHES`,
`RECONCILIATION`, `COMM_TEMPLATES`, `COMM_EVENTS`, `INTEGRATIONS`,
`ERROR_GROUPS`, `INCIDENTS`, `AUTOMATIONS`, `AUTOMATION_RUNS`, `SCHEDULED_JOBS`,
`FEATURE_FLAGS`, `CONTENT_RECORDS`, `PRIVACY_REQUESTS`, `financeSnapshot`,
`businessOverview`, `TODAY_OPS`. Totals are derived from the underlying datasets
so dashboards stay coherent. `resetAdmin` restores all operational collections.
