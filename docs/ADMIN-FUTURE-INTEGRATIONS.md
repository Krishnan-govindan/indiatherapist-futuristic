# Admin Panel — Future Backend Integrations

This phase is frontend-only. Each simulated service is a clean seam for a future
provider. No production providers are chosen now.

| Area | Future integration | Replaces |
|---|---|---|
| Authentication | Auth provider (OIDC/SAML) + real MFA | `login`/`verifyMfa` simulation |
| Database | Primary DB for all records | in-memory stores |
| Document storage | Secure object storage | credential-doc placeholders |
| Payments | Stripe, Razorpay | simulated transactions |
| Payouts | Marketplace payout provider | `PayoutManagementService` sim |
| Video | Video consultation provider | simulated session states |
| Email | Transactional email (Resend/SES) | `CommunicationService` (email) |
| SMS | SMS provider | `CommunicationService` (sms) |
| WhatsApp | WhatsApp Business provider | `CommunicationService` (whatsapp) |
| Push | Push provider | `CommunicationService` (push) |
| AI screening | AI document screening | simulated verification |
| Search | Search engine | in-memory filters |
| Error monitoring | Error-monitoring provider | `ErrorMonitoringService` sim |
| Observability | Metrics/tracing/logs | `IntegrationHealth` sim |
| Automation | Workflow engine + scheduler | `AutomationService`/`ScheduledJobService` |
| Audit | Secure/append-only audit storage | in-memory audit log |

## Security note
Frontend role checks (`can()`), the gate, the approval flow and the demo role
switcher are **demonstrations of intent**. Real access control, data isolation,
PII protection, audit integrity and healthcare-data handling require the backend
and are out of scope for Phase 1.2.
