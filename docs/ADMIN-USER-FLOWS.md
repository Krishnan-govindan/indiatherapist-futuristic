# Admin Panel — Cross-portal User Flows (spec §61)

Each flow runs end-to-end inside the shared demonstration environment. Switch
roles with the floating **Demo controls** or the admin profile-menu role switcher.

## A — Client support request  ✅ verified
Client `/client/support` → submit → ticket appears in `/admin/support` →
agent assigns + replies → reply appears in the client's "Your requests" →
client replies → agent resolves. Internal notes never reach the client.

## B — Therapist support request  ✅ verified (same mechanism)
Therapist support form (topic "Payouts") → ticket routed to the **finance**
queue → agent escalates to finance → status reflected in the therapist's
"Your requests".

## C — Therapist onboarding
Therapist completes onboarding → application in `/admin/applications` →
verifier reviews in `/admin/verification` → requests clarification →
therapist revises → approve + publish → therapist becomes discoverable in
client search (shared `PUBLISHED_THERAPISTS`).

## D — Live session failure
Confirmed appointment → simulate connection problem in `/admin/live-operations`
→ create a technical incident (`/admin/incidents`) → propose retry/reschedule →
if eligible, open a refund review (`/admin/refunds`).

## E — Payment deducted without booking
`/admin/payment-exceptions` shows a successful charge with no confirmed
appointment → finance reviews → `/admin/reconciliation` performs a controlled
resolution → either confirm the booking OR issue a refund (never both, never a
duplicate).

## F — Cancellation & refund
Client cancels → refund request in `/admin/refunds` → eligibility reviewed →
high-value refunds enter `/admin/approvals` → simulate provider processing →
client status, therapist earnings and finance reports update.

## G — Review moderation
Client completes eligible session → submits review → appears in
`/admin/reviews` → approve → therapist profile + rating aggregates update →
client can request removal → aggregates recalculated.

## H — Credential expiration
`/admin/credential-renewals` surfaces registrations nearing expiry → reminder →
therapist submits renewal → verifier reviews → if unresolved at expiry, booking
restrictions apply.

## I — Platform incident
Repeated checkout errors grouped in `/admin/errors` → create incident → link
affected tickets → post status updates on the incident timeline → resolve.

## J — Administrative financial approval  ✅ verified (separation of duties)
Finance prepares a high-value refund/payout → enters `/admin/approvals` → a
**different** reviewer approves (the requester's own Approve button is disabled)
→ audit log records the full chain.
