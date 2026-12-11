# Operational Automations

> Simulated. Nothing runs on a real scheduler or queue.

## Automation Center (`/admin/automations`)
`AutomationRule`: `id, name, trigger, conditions[], actions[], active, lastRun?,
runCount`. Toggle active/paused (`toggleAutomation`). A run-history tab lists
`AutomationExecution` records (`ruleId, at, triggerReceived, actionsExecuted[],
actionsSkipped[]`).

Example rules seeded:
- Booking confirmed → send confirmation + schedule reminders.
- Credential expiring in 30 days → notify therapist + create renewal task.
- Payment failed → create payment exception + notify client.
- Support ticket idle > 24h → escalate priority.

## Scheduled Jobs (`/admin/scheduled-jobs`)
`ScheduledJob`: `id, name, schedule, lastRun?, nextRun, durationMs?, status
(idle|running|success|failed|paused), processed, errors, retries`. "Run"
simulates an execution (`runJob` → status success, lastRun now).

Example jobs: nightly payout batch, reminder dispatch, reconciliation sweep,
credential-expiry scan, analytics rollup.

## Feature Flags (`/admin/feature-flags`)
`FeatureFlag`: `id, label, area, enabled, scope, updatedAt`. Toggle with
`toggleFlag`.

## Maintenance Mode (`/admin/maintenance`)
Simulated toggle + status message preview; nothing is actually taken offline.

## Future backend
Replace with a real workflow/automation engine and job scheduler; flags with a
feature-flag service. See `ADMIN-FUTURE-INTEGRATIONS.md`.
