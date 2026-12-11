// A consistent, informative module scaffold for admin routes whose full build is
// scheduled in a later stage of this phase. Not an empty placeholder: it states
// the module's purpose, its data source and the actions it will expose, so every
// route is reachable and self-describing while the deep build proceeds.
import { Link } from "react-router-dom";
import { Hammer, ArrowLeft } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import { PageTitle } from "@/components/kit";

export function ModuleScaffold({ title, purpose, capabilities, source, stage }: { title: string; purpose: string; capabilities: string[]; source?: string; stage?: string }) {
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title={title} />
      <Card className="mt-4 p-6">
        <div className="flex items-center gap-2"><Badge tone="lavender"><Hammer className="h-3 w-3" /> {stage ?? "Stage build"}</Badge><Badge tone="info">Simulated</Badge></div>
        <p className="mt-3 text-ink-soft">{purpose}</p>
        {source && <p className="mt-2 text-sm text-ink-muted"><strong>Data source:</strong> {source}</p>}
        <div className="mt-4">
          <p className="text-sm font-semibold">This module provides:</p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {capabilities.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm text-ink-soft"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />{c}</li>
            ))}
          </ul>
        </div>
        <Link to="/admin/dashboard" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"><ArrowLeft className="h-4 w-4" /> Back to Command Center</Link>
      </Card>
    </div>
  );
}

export interface ScaffoldDef { path: string; title: string; purpose: string; capabilities: string[]; source?: string; stage?: string }

// Long-tail admin modules whose deep build is scheduled in a later stage of this
// phase. Each is a reachable, self-describing route (not a blank page).
export const SCAFFOLD_ROUTES: ScaffoldDef[] = [
  { path: "credential-renewals", title: "Credential Renewals", purpose: "Track professional registrations approaching expiry and the renewal workflow.", capabilities: ["Expiry countdown per therapist", "Renewal reminders (simulated)", "Document re-submission", "Booking restrictions when lapsed"], source: "adminData.CREDENTIAL_RENEWALS", stage: "Stage B" },
  { path: "calendar", title: "Appointment Calendar", purpose: "A platform-wide calendar of all appointments across therapists and timezones.", capabilities: ["Day / week views", "Filter by therapist & status", "Display-timezone aware", "Click through to appointment detail"], source: "shared appointments store", stage: "Stage C" },
  { path: "rescheduling", title: "Rescheduling Requests", purpose: "Review and action client/therapist reschedule requests.", capabilities: ["Old slot release", "New slot reservation", "Cross-role sync", "Timezone-safe times"], source: "shared appointments store", stage: "Stage C" },
  { path: "cancellations", title: "Cancellation Requests", purpose: "Manage cancellations and eligibility for refunds.", capabilities: ["Cancellation reasons", "Refund eligibility", "Policy windows", "Escalation to finance"], source: "shared appointments store", stage: "Stage C" },
  { path: "no-shows", title: "No-Shows", purpose: "Review client and therapist no-shows and apply configured outcomes.", capabilities: ["Client vs therapist no-show", "Evidence & notes", "Refund / rebooking paths", "Pattern flags"], source: "shared appointments store", stage: "Stage C" },
  { path: "session-incidents", title: "Session Incidents", purpose: "Operational issues that occurred during sessions (connection, no-show, disruption).", capabilities: ["Link to session & ticket", "Severity & resolution", "Refund review trigger", "Incident timeline"], source: "adminStore.incidents", stage: "Stage C" },
  { path: "support/sla", title: "Support SLA", purpose: "Monitor response and resolution SLAs across the support queue.", capabilities: ["First-response timers", "Breach alerts", "Per-queue SLA targets", "Escalation on breach"], source: "adminStore.tickets", stage: "Stage C" },
  { path: "safety", title: "Trust & Safety", purpose: "Restricted clinical-governance and safeguarding case management.", capabilities: ["Restricted access", "Case severity & status", "Interim protective actions", "Decision audit trail"], source: "adminStore.safetyCases", stage: "Stage C" },
  { path: "privacy-requests", title: "Privacy Requests", purpose: "Handle data access, deletion and consent-withdrawal requests with deadlines.", capabilities: ["Request types & deadlines", "Identity verification gate", "Simulated data export", "Completion audit"], source: "adminStore.privacyRequests", stage: "Stage G" },
  { path: "knowledge-base", title: "Knowledge Base", purpose: "Internal help articles and canned responses for support agents.", capabilities: ["Article categories", "Canned replies", "Search", "Usage counts"], source: "content store", stage: "Stage C" },
  { path: "finance", title: "Financial Overview", purpose: "Revenue, collected funds, liabilities and payouts — clearly separated.", capabilities: ["GMV vs revenue vs liabilities", "Commission & fees", "Trend charts", "Reporting currency"], source: "adminData.financeSnapshot", stage: "Stage D" },
  { path: "payment-exceptions", title: "Payment Exceptions", purpose: "Payments without bookings, duplicates, stuck or mismatched charges.", capabilities: ["Exception types", "Reconciliation actions", "Duplicate prevention", "Finance escalation"], source: "adminStore.paymentExceptions", stage: "Stage D" },
  { path: "disputes", title: "Disputes & Chargebacks", purpose: "Track simulated provider disputes and evidence deadlines.", capabilities: ["Dispute reasons", "Evidence due dates", "Status tracking", "Provider labels"], source: "adminStore.disputes", stage: "Stage D" },
  { path: "earnings", title: "Therapist Earnings", purpose: "Per-therapist earnings derived from completed sessions and commission.", capabilities: ["Gross vs net", "Commission applied", "Period breakdowns", "Independent payout currency"], source: "shared payments + commissions", stage: "Stage D" },
  { path: "invoices", title: "Invoices", purpose: "Generated invoices and receipts with immutable historical currency.", capabilities: ["Client receipts", "Platform invoices", "Original-currency preserved", "Downloadable (simulated)"], source: "shared payments store", stage: "Stage D" },
  { path: "reconciliation", title: "Reconciliation", purpose: "Match internal transactions against simulated provider records.", capabilities: ["Matched / mismatched / missing", "Manual resolution", "Duplicate detection", "Currency mismatch flags"], source: "adminStore.reconciliation", stage: "Stage D" },
  { path: "financial-reports", title: "Financial Reports", purpose: "Exportable financial reports grouped by period, country and service.", capabilities: ["Period grouping (IST)", "Role-restricted export", "Revenue vs liabilities", "Reporting currency"], source: "adminData.financeSnapshot", stage: "Stage D" },
  { path: "emails", title: "Email Center", purpose: "Outbound email activity and delivery status (simulated — no real email).", capabilities: ["Delivery status", "Retries & bounces", "Per-recipient history", "Template linkage"], source: "adminStore.commEvents", stage: "Stage E" },
  { path: "email-templates", title: "Email Templates", purpose: "Manage transactional email templates with variables.", capabilities: ["Variable tokens", "Draft / published", "Preview rendering", "Client vs therapist"], source: "adminStore.commTemplates", stage: "Stage E" },
  { path: "sms", title: "SMS & WhatsApp", purpose: "SMS/WhatsApp message activity (simulated — no real delivery).", capabilities: ["Channel status", "Opt-in handling", "Delivery failures", "Template linkage"], source: "adminStore.commEvents", stage: "Stage E" },
  { path: "push-notifications", title: "Push & In-App Notifications", purpose: "Push and in-app notification rules and delivery.", capabilities: ["Notification rules", "In-app vs push", "Read/unread sync", "Preferences"], source: "shared notifications store", stage: "Stage E" },
  { path: "notification-logs", title: "Communication Logs", purpose: "Unified log of all outbound communications across channels.", capabilities: ["All channels", "Filter & search", "Status & retries", "Export"], source: "adminStore.commEvents", stage: "Stage E" },
  { path: "delivery-failures", title: "Delivery Failures", purpose: "Failed and bounced communications with retry actions.", capabilities: ["Failure reasons", "Retry (simulated)", "Per-channel grouping", "Escalation"], source: "adminStore.commEvents", stage: "Stage E" },
  { path: "services", title: "Therapy Services & Specialties", purpose: "Configure therapy services, specialties and session formats.", capabilities: ["Service catalogue", "Specialty taxonomy", "Durations", "Enable/disable"], source: "taxonomy", stage: "Stage B" },
  { path: "countries", title: "Countries & Eligibility", purpose: "Manage supported countries and professional eligibility rules.", capabilities: ["Country list", "Jurisdiction eligibility", "Currency availability", "Language coverage"], source: "taxonomy", stage: "Stage B" },
  { path: "promotions", title: "Promotions", purpose: "Manage coupons and promotional offers.", capabilities: ["Coupon codes", "Discount rules", "Validity windows", "Usage caps"], source: "marketplace config", stage: "Stage F" },
  { path: "campaigns", title: "Campaigns & Funnels", purpose: "Marketing campaigns and conversion funnel analytics.", capabilities: ["Campaign performance", "Funnel stages", "Attribution (simulated)", "Spend vs conversions"], source: "adminData funnels", stage: "Stage F" },
  { path: "referrals", title: "Referrals", purpose: "Referral program configuration and tracking.", capabilities: ["Referral codes", "Reward rules", "Attribution", "Status"], source: "growth store", stage: "Stage F" },
  { path: "retention", title: "Retention Analytics", purpose: "Repeat-booking and retention cohorts.", capabilities: ["Cohort retention", "Repeat-booking rate", "Churn signals", "LTV (simulated)"], source: "shared appointments store", stage: "Stage F" },
  { path: "content/faqs", title: "FAQs & Announcements", purpose: "Manage FAQs and site announcements.", capabilities: ["FAQ categories", "Announcements scheduling", "Publish states", "Ordering"], source: "adminStore.contentRecords", stage: "Stage F" },
  { path: "content/seo", title: "SEO Configuration", purpose: "Per-page SEO metadata for public pages.", capabilities: ["Titles & descriptions", "Canonical URLs", "Open Graph", "Preserve SEO routes"], source: "content store", stage: "Stage F" },
  { path: "system-health", title: "System Health", purpose: "Service availability and operational health (simulated).", capabilities: ["Service status", "Response times", "Error rates", "Uptime"], source: "adminStore.integrations", stage: "Stage F" },
  { path: "errors", title: "Error Monitoring", purpose: "Grouped frontend/runtime errors (simulated — no production monitoring).", capabilities: ["Grouped by signature", "Severity & counts", "Screen correlation", "Link to incident"], source: "adminStore.errorGroups", stage: "Stage F" },
  { path: "incidents", title: "Incident Management", purpose: "Create, track and resolve technical incidents with timelines.", capabilities: ["Severity levels", "Linked errors & tickets", "Status updates", "Resolution timeline"], source: "adminStore.incidents", stage: "Stage F" },
  { path: "automations", title: "Automation Center", purpose: "Operational automation rules and their execution history.", capabilities: ["Trigger → action rules", "Enable / pause", "Run history", "Skipped actions"], source: "adminStore.automations", stage: "Stage F" },
  { path: "scheduled-jobs", title: "Scheduled Jobs", purpose: "Recurring background jobs (reminders, reconciliation, payouts).", capabilities: ["Schedule & next run", "Success / failure", "Run now (simulated)", "Processed counts"], source: "adminStore.scheduledJobs", stage: "Stage F" },
  { path: "feature-flags", title: "Feature Flags", purpose: "Toggle platform features for the demonstration.", capabilities: ["Global toggles", "Per-area grouping", "Audit of changes", "Instant effect"], source: "adminStore.featureFlags", stage: "Stage F" },
  { path: "approvals", title: "Approval Workflows", purpose: "High-value finance and sensitive-action approvals with separation of duties.", capabilities: ["Pending approvals", "Separate approver", "Reason capture", "Full audit chain"], source: "adminStore.approvals", stage: "Stage G" },
  { path: "integrations", title: "Integration Status", purpose: "Status of future backend integrations (all simulated here).", capabilities: ["Payment / video / email / SMS", "Connected vs not-connected", "Future-integration notes", "Health"], source: "adminStore.integrations", stage: "Stage F" },
  { path: "maintenance", title: "Maintenance Mode", purpose: "Toggle simulated maintenance mode and status messaging.", capabilities: ["Maintenance toggle", "Scheduled windows", "Status banner", "Allowlist"], source: "settings store", stage: "Stage F" },
  { path: "team", title: "Team Members", purpose: "Manage administrative team members and their roles.", capabilities: ["Invite (simulated)", "Assign roles", "Suspend / reactivate", "MFA status"], source: "adminStore.team", stage: "Stage G" },
  { path: "data-management", title: "Data Management", purpose: "Demo data controls — scenario selector and reset.", capabilities: ["Demo scenario selector", "Reset demo data", "Export (simulated)", "Record counts"], source: "adminStore", stage: "Stage G" },
];

