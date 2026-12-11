# Support Operations

## Unified Support Inbox (`/admin/support`)
One workspace for client **and** therapist requests. Tickets live in
`useAdminStore.tickets` so they are shared across portals.

### Ticket model (`AdminTicket`)
`id, requester (client|therapist), requesterId, requesterName, subject, category,
queue, priority, status, assignedTo?, messages[], tags[], createdAt, updatedAt,
firstResponseAt?, resolvedAt?, slaDueAt?, satisfaction?`.

`TicketStatus`: `new, open, assigned, in_progress, awaiting_client,
awaiting_therapist, awaiting_finance, awaiting_technical, escalated, resolved,
closed, reopened`.

Queues: `client, therapist, finance, technical, verification`.

### Agent actions
- Assign / reassign (`assignTicket`)
- Change status (`setTicketStatus`) and priority (`setTicketPriority`)
- Escalate to a queue (`escalateTicket`)
- Reply to user (`replyTicket(id, text, false)`) or add an **internal note**
  (`replyTicket(id, text, true)`) — internal notes are styled distinctly and are
  never shown in the user's portal
- Resolve

### Cross-portal round-trip (verified)
Client/therapist submit via `createTicket` → inbox → agent reply → appears in the
user's portal "Your requests" (shared `MyTickets` component). First-response time
is captured on the first non-internal reply.

## SLA (`/admin/support/sla`)
Monitors open tickets, flags breaches against `slaDueAt`, and reports a
first-response-met rate. Response deadlines are computed from timestamps and are
timezone-independent.

## Complaints (`/admin/complaints`) & Trust & Safety (`/admin/safety`)
Complaints are general; safety cases are **restricted** to the
`safety_reviewer`/`super_admin` roles, are fully audited, and never expose
session content. Admins can never watch/listen to sessions.

## Knowledge Base (`/admin/knowledge-base`)
Internal articles / canned replies for agents.

## Privacy
Ticket previews and logs never contain clinical content. Agents see only the
account and appointment context needed to resolve the request.
