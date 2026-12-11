# Future Integrations (Phase 2+)

The frontend is built against clean contracts (`src/lib/types.ts`) so a real
backend can slot in behind the existing service layer (`src/lib/services.ts`)
with minimal UI change.

## Replace the mock engine
| Mock (today) | Real (future) |
|---|---|
| `mockData.ts` seeded generation | Database (Postgres) + API |
| `services.ts` `simulateNetwork` | REST/GraphQL client with real latency/errors |
| `interpretQuery` / `getMatches` | Search service (e.g. typesense/opensearch) + a real, auditable matching/ranking service |
| `simulatePayment` | Payment provider (Stripe + Razorpay/UPI) with webhooks |
| In-memory availability | Calendar/availability service with locking to prevent double-booking |

## Services to integrate
- **Auth & identity:** email/phone OTP, Google OAuth, session management, MFA.
- **Payments & payouts:** Stripe (global cards/Apple/Google Pay) + Razorpay/UPI (India); escrow, refunds, therapist payouts, tax docs.
- **Video:** Daily/Twilio/Agora for secure, optionally-recorded sessions; waiting room, device checks, network adaptation.
- **Messaging & notifications:** real-time messaging; email (transactional), SMS, WhatsApp, and push.
- **Verification:** document OCR + registry cross-checks (RCI/RCA etc.) as *advisory* input to mandatory human review.
- **Analytics:** privacy-respecting product analytics and aggregate acquisition reporting (no individual tracking).
- **Content:** headless CMS for blog/resources/policies with versioned consent.

## Compliance & safety (must-haves before launch)
- Data protection: India **DPDP Act**, plus GDPR/CCPA for diaspora users.
- Clinical governance: jurisdiction eligibility, teletherapy consent, record-keeping, mandatory-reporting and crisis-escalation workflows.
- Security: encryption in transit/at rest, least-privilege admin, full audit trails, PII minimization.

## Native mobile (future)
The responsive web app can be complemented by React Native / Expo apps sharing
the same types and service contracts. A native build cannot be a single public
URL, so it is intentionally out of scope for this demonstration.
