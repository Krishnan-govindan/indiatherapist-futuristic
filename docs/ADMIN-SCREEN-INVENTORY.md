# Admin Panel — Screen Inventory

All routes are under `/admin/` and gated behind `/admin/login`. Status: **Full** =
built-out module; every listed route is reachable and renders real/simulated data.

## Auth (public)
| Route | Screen | Status |
|---|---|---|
| `/admin/login` | Email + password sign-in | Full |
| `/admin/forgot-password` | Password reset (simulated) | Full |
| `/admin/verify` | MFA code (123456) | Full |

## Overview
| Route | Screen | Status |
|---|---|---|
| `/admin/dashboard` | Command Center | Full |
| `/admin/live-operations`, `/admin/live-sessions` | Live Operations / Sessions | Full |
| `/admin/action-center` | Action Center | Full |
| `/admin/analytics` | Business Analytics | Full |

## People
| Route | Screen | Status |
|---|---|---|
| `/admin/clients`, `/admin/clients/:id` | Client directory + detail | Full |
| `/admin/therapists`, `/admin/therapists/:id` | Therapist directory + detail | Full |
| `/admin/applications`, `/admin/applications/:id` | Applications + detail | Full |
| `/admin/verification` | Credential verification | Full |
| `/admin/credential-renewals` | Renewals (Workflow H) | Full |

## Appointments
| Route | Screen | Status |
|---|---|---|
| `/admin/appointments` | All appointments | Full |
| `/admin/calendar` | Calendar (tz-grouped) | Full |
| `/admin/rescheduling`, `/admin/cancellations`, `/admin/no-shows` | Request/exception lists | Full |
| `/admin/session-incidents` | Session incidents | Full |

## Support & Safety
| Route | Screen | Status |
|---|---|---|
| `/admin/support` | Unified Support Inbox (cross-portal) | Full |
| `/admin/support/sla` | SLA monitoring | Full |
| `/admin/complaints` | Complaints | Full |
| `/admin/safety` | Trust & Safety (restricted) | Full |
| `/admin/privacy-requests` | Privacy requests | Full |
| `/admin/knowledge-base` | Knowledge base | Full |

## Finance
| Route | Screen | Status |
|---|---|---|
| `/admin/finance` | Financial Overview | Full |
| `/admin/payments` | Transactions | Full |
| `/admin/payment-exceptions` | Exceptions (Workflow E) | Full |
| `/admin/refunds` | Refunds | Full |
| `/admin/disputes` | Disputes | Full |
| `/admin/earnings` | Therapist earnings | Full |
| `/admin/payouts` | Payouts | Full |
| `/admin/commissions` | Commissions | Full |
| `/admin/invoices` | Invoices/receipts | Full |
| `/admin/reconciliation` | Reconciliation | Full |
| `/admin/financial-reports` | Reports | Full |

## Communications
| Route | Screen | Status |
|---|---|---|
| `/admin/emails` | Email Center | Full |
| `/admin/email-templates` | Templates (preview + edit) | Full |
| `/admin/sms` | SMS & WhatsApp | Full |
| `/admin/push-notifications` | Push & in-app | Full |
| `/admin/notification-logs` | Unified logs | Full |
| `/admin/delivery-failures` | Failures + retry | Full |

## Marketplace
| Route | Screen | Status |
|---|---|---|
| `/admin/professional-categories` | Categories | Full |
| `/admin/services` | Services & specialties | Full |
| `/admin/countries` | Countries & eligibility | Full |
| `/admin/pricing` | Pricing | Full |
| `/admin/promotions` | Promotions | Full |
| `/admin/reviews` | Review moderation | Full |

## Growth
| Route | Screen | Status |
|---|---|---|
| `/admin/acquisition/clients`, `/admin/acquisition/therapists` | Acquisition | Full |
| `/admin/campaigns` | Campaigns & funnels | Full |
| `/admin/referrals` | Referrals | Full |
| `/admin/retention` | Retention | Full |

## Content
| Route | Screen | Status |
|---|---|---|
| `/admin/content` | Website content | Full |
| `/admin/content/faqs` | FAQs & announcements | Full |
| `/admin/content/seo` | SEO configuration | Full |
| `/admin/policies` | Policies | Full |

## Platform Operations
| Route | Screen | Status |
|---|---|---|
| `/admin/system-health` | System health | Full |
| `/admin/errors` | Error monitoring | Full |
| `/admin/integrations` | Integration status | Full |
| `/admin/incidents` | Incident management (Workflows D, I) | Full |
| `/admin/automations` | Automation center | Full |
| `/admin/scheduled-jobs` | Scheduled jobs | Full |
| `/admin/feature-flags` | Feature flags | Full |
| `/admin/maintenance` | Maintenance mode | Full |

## Administration / Governance
| Route | Screen | Status |
|---|---|---|
| `/admin/team` | Team members | Full |
| `/admin/roles` | Roles & permission matrix | Full |
| `/admin/approvals` | Approval workflows (Workflow J) | Full |
| `/admin/audit-logs` | Audit logs | Full |
| `/admin/data-management` | Demo scenarios + reset | Full |
| `/admin/settings` | Platform settings | Full |
