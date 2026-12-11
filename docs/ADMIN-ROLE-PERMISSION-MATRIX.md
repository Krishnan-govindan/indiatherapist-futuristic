# Admin Panel — Roles & Permission Matrix (spec §6)

> Frontend permissions are a **demonstration of intent**, not production
> security. Real enforcement requires a backend. The matrix is also rendered
> live at `/admin/roles`.

## Roles (`lib/adminData.ts` → `ADMIN_ROLES`)
| Role id | Name | Scope |
|---|---|---|
| `super_admin` | Super Administrator | `*` all areas |
| `operations_manager` | Operations Manager | appointments, live ops, support, marketplace, escalations |
| `support_agent` | Customer Support Agent | support, complaints, limited client/therapist/appointment read |
| `onboarding_specialist` | Therapist Onboarding Specialist | applications, onboarding, clarifications |
| `credential_verifier` | Credential Verification Specialist | application documents, verification, approvals |
| `finance_manager` | Finance Manager | transactions, refunds, commissions, payouts, reports, reconciliation |
| `safety_reviewer` | Clinical Governance & Safety Reviewer | safety cases, safeguarding, restricted complaints |
| `marketing_manager` | Marketing Manager | acquisition, campaigns, promotions, aggregate analytics |
| `content_manager` | Content Manager | website content, blogs, FAQs, policy drafts |
| `technical_admin` | Technical Administrator | system, errors, integrations, incidents |
| `read_only_analyst` | Read-Only Analyst | view-only dashboards |

## Verbs (`PERMISSION_VERBS`)
`view`, `create`, `edit`, `approve`, `reject`, `refund`, `manage_payouts`,
`export`, `configure`, `manage_access`.

## Areas (`PERMISSION_AREAS`)
clients, therapists, applications, verification, appointments, live_ops, support,
complaints, privacy, finance, refunds, payouts, commissions, reconciliation,
communications, reviews, marketplace, growth, content, system, errors, incidents,
automations, team, roles, approvals, audit, settings.

## The check
`can(roleId, area, verb)` consults `role.permissions`. `"*"` area grants all;
an area mapped to `"*"` grants all verbs. The sidebar filters items by
`can(role, area, "view")`; sensitive buttons gate on the relevant verb.

## Guardrails (spec §63)
- Ordinary support agents cannot open confidential clinical records.
- Marketing cannot access sensitive client PII.
- Finance cannot read therapy conversations.
- Credential documents are limited to verification roles.
- Restricted safety complaints stay restricted (`safety_reviewer`/`super_admin`).
- No admin role can watch or listen to therapy sessions.
- Sensitive actions require a reason + confirmation; high-value finance/security
  actions require a separate approver (`/admin/approvals`).
