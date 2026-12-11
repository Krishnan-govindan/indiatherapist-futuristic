# Admin Data Models

Defined in `src/lib/adminTypes.ts`. Shared marketplace models (User, Therapist,
TherapistPublicProfile, TherapistApplication, Appointment, Payment, Refund,
Payout, Review, Notification, ConsentRecord) live in `src/lib/types.ts` and are
**not** duplicated here — the admin panel reads/writes those directly.

## Access control
- `AdminRoleId` — 11 role ids (see ADMIN-ROLE-PERMISSION-MATRIX).
- `PermissionArea`, `PermissionVerb`, `AdminRole { id, name, description,
  permissions }`.
- `AdminUser { id, name, email, roleId, department, status
  (active|invited|suspended), lastLogin?, openTasks, assignedTickets,
  mfaEnabled }`.

## Operations
- `AdminTask { id, category, relatedId?, relatedLabel?, priority, status, createdAt,
  assignedTo?, dueAt?, notes[], recommendedAction? }`.
- `ApprovalRequest { id, type, summary, requestedBy, approver?, amountUSD?,
  threshold?, status (pending|approved|rejected|cancelled|expired), createdAt,
  decidedAt?, reason? }`.
- `AdminTicket` + `TicketMessage` — see SUPPORT-OPERATIONS.
- `SafetyCase { id, category, severity, status, summary, assignedTo?, createdAt,
  timeline[], restricted }`.
- `CredentialReview`, credential renewal records.

## Finance
- `PaymentException { id, type, paymentId?, appointmentId?, amountUSD?, currency?,
  detail, status (open|investigating|resolved), createdAt }`.
- `Dispute { id, provider, clientName, amountUSD, currency, reason, responseBy,
  status (evidence_required|under_review|won|lost) }`.
- `CommissionRule`, `PayoutBatch`, `ReconciliationRecord { id, internalRef,
  providerRef?, amountUSD, currency, state, note? }`.

## Communications
- `CommunicationTemplate`, `CommunicationEvent` — see COMMUNICATION-ARCHITECTURE.

## Platform
- `IntegrationHealth { id, name, category, status, responseMs?, errorRatePct?,
  lastSuccess?, lastFailure? }`.
- `ErrorGroup { id, category, message, screen, severity, count, firstSeen,
  lastSeen, status, assignedTo?, correlationId? }`.
- `TechnicalIncident { id, title, area, severity (sev1..sev4), status, startedAt,
  owner, impact, affectedCount, relatedErrorIds[], relatedTicketIds[], updates[] }`.
- `AutomationRule`, `AutomationExecution`, `ScheduledJob`, `FeatureFlag`.

## Content & privacy
- `ContentRecord { id, type (page|faq|blog|announcement|policy), title, slug,
  state, updatedAt }`.
- `PrivacyRequest { id, type, requesterName, requesterType, status, dueAt,
  assignedTo? }`.

## Chrome / demo
- `DemoScenario` — 10 scenario ids for the demo scenario selector.

## Identifiers
All relationships use stable unique ids; records are never duplicated across
screens. Public, private, operational, financial and restricted fields are
separated.
