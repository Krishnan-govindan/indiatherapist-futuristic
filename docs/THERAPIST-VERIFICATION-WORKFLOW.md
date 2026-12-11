# Therapist Verification Workflow (Workflows C & H)

## Application lifecycle
`TherapistApplication.state`:
`submitted → automated_screening → additional_documents_required →
human_review_required → appeal_submitted → approved/rejected`, then published.

- **Submitted**: therapist completes onboarding; the application appears in
  `/admin/applications` and in the therapist's own status page (shared record).
- **Automated screening**: simulated first-pass checks (clearly labelled as
  simulated — no real AI document verification).
- **Additional documents required**: verifier requests clarification; the
  therapist sees the request and resubmits; the application returns to review.
- **Human review required**: a credential verifier opens
  `/admin/applications/:id`, reviews documents (restricted access), and decides.
- **Approved + published**: the therapist becomes discoverable in client search
  (`PUBLISHED_THERAPISTS`). Not before.

## Credential renewals (`/admin/credential-renewals`, Workflow H)
Registrations nearing expiry are surfaced with days-remaining badges
(≤14 danger, ≤30 warning). Flow: reminder → therapist submits updated docs →
verifier reviews → if unresolved at expiry, configured booking restrictions
apply and existing appointments enter a resolution workflow.

## Access control
Only `credential_verifier` and `super_admin` can open credential documents.
Documents never appear in ordinary search, logs or exports. No real documents or
registration numbers are used — all data is fictional.

## Future backend
Replace simulated screening with an AI-assisted document-screening provider and
secure document storage; replace the registration lookups with authority APIs.
See `ADMIN-FUTURE-INTEGRATIONS.md`.
