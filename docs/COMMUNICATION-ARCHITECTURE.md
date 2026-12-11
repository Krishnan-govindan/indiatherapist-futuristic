# Communication Architecture

> All channels are simulated. No real email, SMS, WhatsApp or push is ever sent.

## Channels
`CommChannel`: `email, sms, whatsapp, push, in_app`.

## Events (`useAdminStore.commEvents`)
`CommunicationEvent`: `id, channel, subject, recipient, recipientType
(client|therapist|admin), status (queued|sent|delivered|failed|bounced),
failureReason?, retries, createdAt`.

### Screens
| Route | Channels | Notes |
|---|---|---|
| `/admin/emails` | email | Email Center |
| `/admin/sms` | sms, whatsapp | |
| `/admin/push-notifications` | push, in_app | |
| `/admin/notification-logs` | all | Unified log |
| `/admin/delivery-failures` | failed/bounced | Retry (`retryComm`) |

Each screen shows sent / delivered / failed counts and a per-event table.
Failed/bounced events can be retried (simulated — increments `retries`, clears
the failure reason, sets status back to `sent`).

## Templates (`/admin/email-templates`)
`CommunicationTemplate`: `id, name, channel, category, subject, body,
variables[], state (draft|published|archived), updatedAt`. Supports preview
(renders subject/body + variable tokens like `{{client_first_name}}`) and edit
(`saveTemplate`).

## Notifications
In-app notifications remain in the shared store (`useStore`) and follow the
user's timezone; they deep-link to the related appointment, application,
transaction or message, and support read/unread, unread count, mark-all-read and
preferences (Phase 1.1 + 1.2).

## Future backend
Swap simulated events for a transactional email provider (e.g. Resend/SES), an
SMS provider, a WhatsApp Business provider and a push provider. The
`CommunicationService` interface is the seam. See `ADMIN-FUTURE-INTEGRATIONS.md`.
