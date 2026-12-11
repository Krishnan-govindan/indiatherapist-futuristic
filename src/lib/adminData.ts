// ============================================================================
// India Therapist 2.0 — Admin Panel mock data, roles & helpers (Phase 1.2)
// All fictional. Derived from the shared mockData where possible so admin views
// stay consistent with the client/therapist portals.
// ============================================================================
import type {
  AdminRole, AdminRoleId, AdminUser, AdminTask, ApprovalRequest, AdminTicket,
  SafetyCase, CredentialReview, PaymentException, Dispute, CommissionRule,
  PayoutBatch, ReconciliationRecord, CommunicationTemplate, CommunicationEvent,
  IntegrationHealth, ErrorGroup, TechnicalIncident, AutomationRule, AutomationExecution,
  ScheduledJob, FeatureFlag, ContentRecord, PrivacyRequest, PermissionArea, PermissionVerb,
} from "./adminTypes";
import { THERAPISTS, PUBLISHED_THERAPISTS, CLIENTS, PAYMENTS, APPLICATIONS } from "./mockData";

const now = Date.now();
const iso = (hoursAgo: number) => new Date(now - hoursAgo * 3600_000).toISOString();
const isoAhead = (hoursAhead: number) => new Date(now + hoursAhead * 3600_000).toISOString();

// ---- Roles & permission matrix (spec §6, §52) ------------------------------
export const ADMIN_ROLES: AdminRole[] = [
  { id: "super_admin", name: "Super Administrator", description: "Full platform configuration and administrative team management.", permissions: { "*": "*" } },
  { id: "operations_manager", name: "Operations Manager", description: "Appointments, operational requests, marketplace and escalations.", permissions: { appointments: ["view","edit","create"], live_ops: ["view","edit"], support: ["view","edit"], complaints: ["view"], marketplace: ["view","edit","configure"], reviews: ["view","approve","reject"], therapists: ["view","edit"], clients: ["view"], incidents: ["view","create"] } },
  { id: "support_agent", name: "Customer Support Agent", description: "Client and therapist tickets with limited account/appointment context.", permissions: { support: ["view","create","edit"], clients: ["view"], therapists: ["view"], appointments: ["view"] } },
  { id: "onboarding_specialist", name: "Therapist Onboarding Specialist", description: "Recruitment, applications and onboarding progress.", permissions: { applications: ["view","edit","approve","reject"], therapists: ["view","edit"], support: ["view"] } },
  { id: "credential_verifier", name: "Credential Verification Specialist", description: "Application documents and verification workflows.", permissions: { verification: ["view","edit","approve","reject"], applications: ["view"] } },
  { id: "finance_manager", name: "Finance Manager", description: "Transactions, refunds, commissions, payouts and reports.", permissions: { finance: ["view","export"], refunds: ["view","approve","reject","refund"], payouts: ["view","manage_payouts","approve"], commissions: ["view","configure"], reconciliation: ["view","edit"] } },
  { id: "safety_reviewer", name: "Clinical Governance & Safety Reviewer", description: "Misconduct reports and restricted safety escalations.", permissions: { complaints: ["view","edit","approve"], privacy: ["view"] } },
  { id: "marketing_manager", name: "Marketing Manager", description: "Acquisition analytics, campaigns and approved promotions.", permissions: { growth: ["view","edit","configure"], marketplace: ["view"] } },
  { id: "content_manager", name: "Content Manager", description: "Website content, blogs, FAQs and policy drafts.", permissions: { content: ["view","create","edit"] } },
  { id: "technical_admin", name: "Technical Administrator", description: "System errors, incidents, integrations and troubleshooting.", permissions: { system: ["view","configure"], errors: ["view","edit"], incidents: ["view","create","edit"], automations: ["view","edit","configure"] } },
  { id: "read_only_analyst", name: "Read-Only Analyst", description: "Authorized aggregate dashboards without modification.", permissions: { finance: ["view"], growth: ["view"], appointments: ["view"], therapists: ["view"], clients: ["view"] } },
];

export const getAdminRole = (id: AdminRoleId) => ADMIN_ROLES.find((r) => r.id === id)!;

/** Demo-only permission check (NOT production security). */
export function can(roleId: AdminRoleId, area: PermissionArea, verb: PermissionVerb): boolean {
  const role = getAdminRole(roleId);
  if (!role) return false;
  const all = role.permissions["*"];
  if (all === "*") return true;
  if (Array.isArray(all) && all.includes(verb)) return true;
  const a = role.permissions[area];
  if (a === "*") return true;
  if (Array.isArray(a) && a.includes(verb)) return true;
  return false;
}

export const PERMISSION_AREAS: PermissionArea[] = [
  "clients","therapists","applications","verification","appointments","live_ops",
  "support","complaints","privacy","finance","refunds","payouts","commissions",
  "reconciliation","communications","reviews","marketplace","growth","content",
  "system","errors","incidents","automations","team","roles","approvals","audit","settings",
];
export const PERMISSION_VERBS: PermissionVerb[] = [
  "view","create","edit","approve","reject","refund","manage_payouts","export","configure","manage_access",
];

// ---- Admin team (spec §52) -------------------------------------------------
export const ADMIN_TEAM: AdminUser[] = [
  { id: "au_01", name: "Priya Menon", email: "priya@admin.indiatherapist.com", roleId: "super_admin", department: "Leadership", status: "active", lastLogin: iso(1), openTasks: 3, assignedTickets: 0, mfaEnabled: true },
  { id: "au_02", name: "Rahul Desai", email: "rahul@admin.indiatherapist.com", roleId: "operations_manager", department: "Operations", status: "active", lastLogin: iso(2), openTasks: 7, assignedTickets: 4, mfaEnabled: true },
  { id: "au_03", name: "Sana Khan", email: "sana@admin.indiatherapist.com", roleId: "support_agent", department: "Support", status: "active", lastLogin: iso(0.5), openTasks: 0, assignedTickets: 12, mfaEnabled: true },
  { id: "au_04", name: "Arjun Rao", email: "arjun@admin.indiatherapist.com", roleId: "credential_verifier", department: "Trust", status: "active", lastLogin: iso(5), openTasks: 9, assignedTickets: 0, mfaEnabled: true },
  { id: "au_05", name: "Meera Iyer", email: "meera@admin.indiatherapist.com", roleId: "finance_manager", department: "Finance", status: "active", lastLogin: iso(3), openTasks: 5, assignedTickets: 2, mfaEnabled: true },
  { id: "au_06", name: "Vikram Nair", email: "vikram@admin.indiatherapist.com", roleId: "onboarding_specialist", department: "Growth", status: "active", lastLogin: iso(8), openTasks: 6, assignedTickets: 1, mfaEnabled: false },
  { id: "au_07", name: "Dr. Leela Varma", email: "leela@admin.indiatherapist.com", roleId: "safety_reviewer", department: "Clinical Governance", status: "active", lastLogin: iso(20), openTasks: 2, assignedTickets: 0, mfaEnabled: true },
  { id: "au_08", name: "Tech Ops Bot", email: "tech@admin.indiatherapist.com", roleId: "technical_admin", department: "Engineering", status: "active", lastLogin: iso(1), openTasks: 4, assignedTickets: 0, mfaEnabled: true },
  { id: "au_09", name: "Nikhil Shah", email: "nikhil@admin.indiatherapist.com", roleId: "marketing_manager", department: "Growth", status: "invited", openTasks: 0, assignedTickets: 0, mfaEnabled: false },
];
const agentNames = ADMIN_TEAM.map((a) => a.name);

// ---- Action Center tasks (spec §8) -----------------------------------------
export const ADMIN_TASKS: AdminTask[] = [
  { id: "tsk_01", category: "application", title: "3 therapist applications awaiting first review", relatedType: "application", priority: "high", createdAt: iso(6), dueAt: isoAhead(18), assignedTo: "Vikram Nair", status: "open", recommended: "Open the application review queue", notes: [] },
  { id: "tsk_02", category: "credential_expiry", title: "Dr. Harish Kapoor — registration expires in 12 days", relatedType: "therapist", priority: "normal", createdAt: iso(10), dueAt: isoAhead(288), assignedTo: "Arjun Rao", status: "assigned", recommended: "Send a renewal request", notes: [] },
  { id: "tsk_03", category: "payment_failure", title: "Payment failed — retry or contact client", relatedType: "payment", priority: "high", createdAt: iso(2), dueAt: isoAhead(4), status: "open", recommended: "Review the failed-payments queue", notes: [] },
  { id: "tsk_04", category: "payout_failure", title: "Payout to Nisha Nair failed (invalid account)", relatedType: "payout", priority: "urgent", createdAt: iso(1), dueAt: isoAhead(2), assignedTo: "Meera Iyer", status: "in_progress", recommended: "Investigate and retry the payout", notes: [] },
  { id: "tsk_05", category: "support", title: "Urgent ticket: payment deducted, booking not confirmed", relatedType: "ticket", priority: "critical", createdAt: iso(0.5), dueAt: isoAhead(1), assignedTo: "Sana Khan", status: "in_progress", recommended: "Escalate to finance reconciliation", notes: [] },
  { id: "tsk_06", category: "review", title: "5 reviews awaiting moderation", relatedType: "review", priority: "normal", createdAt: iso(14), status: "open", recommended: "Open the review moderation queue", notes: [] },
  { id: "tsk_07", category: "complaint", title: "Unassigned complaint: inappropriate communication", relatedType: "complaint", priority: "urgent", createdAt: iso(4), dueAt: isoAhead(6), status: "open", recommended: "Assign to a safety reviewer", notes: [] },
  { id: "tsk_08", category: "incident", title: "Checkout errors spiking on mobile web", relatedType: "incident", priority: "high", createdAt: iso(3), assignedTo: "Tech Ops Bot", status: "in_progress", recommended: "Open the incident and link errors", notes: [] },
  { id: "tsk_09", category: "privacy", title: "Data-access request due in 3 days", relatedType: "privacy", priority: "normal", createdAt: iso(48), dueAt: isoAhead(72), assignedTo: "Priya Menon", status: "assigned", recommended: "Prepare the data export", notes: [] },
];

// ---- Approvals (spec §53) --------------------------------------------------
export const APPROVALS: ApprovalRequest[] = [
  { id: "apr_01", type: "high_value_refund", summary: "Refund $240 to client (duplicate payment)", requestedBy: "Sana Khan", amountUSD: 240, threshold: 150, status: "pending", createdAt: iso(3) },
  { id: "apr_02", type: "payout_batch", summary: "December payout batch — 86 therapists, $41,200", requestedBy: "Meera Iyer", amountUSD: 41200, status: "pending", createdAt: iso(5) },
  { id: "apr_03", type: "commission_change", summary: "Lower default commission 20% → 18%", requestedBy: "Priya Menon", status: "pending", createdAt: iso(26) },
  { id: "apr_04", type: "therapist_suspension", summary: "Suspend therapist pending misconduct review", requestedBy: "Dr. Leela Varma", status: "approved", createdAt: iso(50), decidedAt: iso(48), approver: "Priya Menon", reason: "Interim protective action" },
];

// ---- Support tickets (cross-portal, spec §17–20) ---------------------------
export const SEED_TICKETS: AdminTicket[] = [
  {
    id: "TKT-10231", requester: "client", requesterId: "client_demo", requesterName: "Ananya S.",
    category: "Payment deducted but booking not confirmed", subject: "Paid but no confirmation",
    priority: "critical", status: "in_progress", channel: "in_app", relatedPaymentId: PAYMENTS[0]?.id,
    assignedTo: "Sana Khan", queue: "finance", tags: ["payment","reconciliation"],
    createdAt: iso(0.5), updatedAt: iso(0.2), firstResponseAt: iso(0.4), slaDueAt: isoAhead(1),
    messages: [
      { id: "m1", author: "Ananya S.", authorRole: "client", text: "My card was charged but I don't see a confirmed appointment.", at: iso(0.5) },
      { id: "m2", author: "Sana Khan", authorRole: "support_admin", text: "Thanks for flagging — I'm checking with our finance team now.", at: iso(0.4) },
      { id: "m3", author: "Sana Khan", authorRole: "support_admin", text: "Escalating to finance reconciliation.", at: iso(0.3), internal: true },
    ],
  },
  {
    id: "TKT-10229", requester: "therapist", requesterId: PUBLISHED_THERAPISTS[4]?.id ?? "th", requesterName: PUBLISHED_THERAPISTS[4]?.displayName ?? "Therapist",
    category: "Payout delay", subject: "December payout not received",
    priority: "high", status: "awaiting_finance", channel: "email",
    assignedTo: "Sana Khan", queue: "finance", tags: ["payout"],
    createdAt: iso(26), updatedAt: iso(20), firstResponseAt: iso(24), slaDueAt: isoAhead(10),
    messages: [
      { id: "m1", author: PUBLISHED_THERAPISTS[4]?.displayName ?? "Therapist", authorRole: "therapist", text: "My December payout hasn't arrived yet. Can you check?", at: iso(26) },
      { id: "m2", author: "Sana Khan", authorRole: "support_admin", text: "Looking into it — escalating to finance.", at: iso(24) },
    ],
  },
  {
    id: "TKT-10224", requester: "client", requesterId: "c_1002", requesterName: "Rohan M.",
    category: "Session connection problem", subject: "Video wouldn't connect",
    priority: "high", status: "escalated", channel: "in_app",
    queue: "technical", tags: ["video","technical"], assignedTo: "Tech Ops Bot",
    createdAt: iso(30), updatedAt: iso(28), slaDueAt: iso(-2),
    messages: [{ id: "m1", author: "Rohan M.", authorRole: "client", text: "The video call kept dropping during my session.", at: iso(30) }],
  },
  {
    id: "TKT-10218", requester: "therapist", requesterId: "th_0085", requesterName: "Abhishek Subramanian",
    category: "Credential verification delay", subject: "Verification pending 2 weeks",
    priority: "normal", status: "assigned", channel: "in_app", queue: "verification",
    assignedTo: "Arjun Rao", tags: ["verification"], createdAt: iso(60), updatedAt: iso(40), slaDueAt: isoAhead(24),
    messages: [{ id: "m1", author: "Abhishek Subramanian", authorRole: "therapist", text: "Any update on my credential review?", at: iso(60) }],
  },
  {
    id: "TKT-10211", requester: "client", requesterId: "c_1044", requesterName: "Divya P.",
    category: "Refund request", subject: "Refund for cancelled session",
    priority: "normal", status: "resolved", channel: "in_app", queue: "finance",
    assignedTo: "Meera Iyer", tags: ["refund"], createdAt: iso(90), updatedAt: iso(70), resolvedAt: iso(70), satisfaction: 5,
    messages: [
      { id: "m1", author: "Divya P.", authorRole: "client", text: "I cancelled in time but haven't seen my refund.", at: iso(90) },
      { id: "m2", author: "Meera Iyer", authorRole: "finance_admin" as any, text: "Your full refund has been processed — allow 3–5 days.", at: iso(70) },
    ],
  },
];

// ---- Safety cases (spec §21) -----------------------------------------------
export const SAFETY_CASES: SafetyCase[] = [
  { id: "SC-3001", category: "inappropriate_communication", severity: "high", status: "under_investigation", subjectType: "therapist", subjectId: PUBLISHED_THERAPISTS[8]?.id ?? "th", summary: "Client reported an inappropriate message outside session scope.", assignedTo: "Dr. Leela Varma", createdAt: iso(40), restricted: true, timeline: [{ at: iso(40), event: "Submitted" }, { at: iso(38), event: "Initial assessment", by: "Dr. Leela Varma" }, { at: iso(20), event: "Interim: new bookings paused pending review", by: "Dr. Leela Varma" }] },
  { id: "SC-3000", category: "misrepresentation", severity: "medium", status: "decision_pending", subjectType: "therapist", subjectId: PUBLISHED_THERAPISTS[14]?.id ?? "th", summary: "Allegation of overstated years of experience.", assignedTo: "Dr. Leela Varma", createdAt: iso(120), restricted: true, timeline: [{ at: iso(120), event: "Submitted" }, { at: iso(100), event: "Assigned", by: "Priya Menon" }] },
];

// ---- Credential reviews (spec §13) -----------------------------------------
export const CREDENTIAL_REVIEWS: CredentialReview[] = APPLICATIONS.slice(0, 8).map((a, i) => ({
  id: `cr_${i + 1}`,
  applicationId: a.id,
  therapistName: a.displayName,
  docType: ["Professional registration", "Degree certificate", "Identity document", "Experience letter"][i % 4],
  status: (["screening_done", "clarification_required", "authority_pending", "verified", "not_reviewed", "verified", "screening_done", "unable_to_verify"] as const)[i],
  checks: [
    { label: "Name consistency", result: i % 3 === 0 ? "warn" : "pass", extracted: a.displayName, claimed: a.displayName },
    { label: "Registration number", result: i === 1 ? "fail" : "pass", extracted: `RCI-${1000 + i}`, claimed: `RCI-${1000 + i}` },
    { label: "Expiration date", result: i === 1 ? "warn" : "pass", extracted: i === 1 ? "missing" : "2027-05-01", claimed: "2027-05-01" },
    { label: "Document quality", result: "pass" },
  ],
  reviewerNotes: i === 1 ? "Certificate is missing its expiration date — clarification requested." : undefined,
  expiresAt: isoAhead([7, 30, 60, 90, 300, 300, 45, 20][i] * 24),
}));

// ---- Credential renewals (spec §13) ----------------------------------------
export const CREDENTIAL_RENEWALS = PUBLISHED_THERAPISTS.slice(0, 12).map((t, i) => ({
  therapistId: t.id, name: t.displayName,
  authority: "Rehabilitation Council of India",
  regNumber: `RCI-A${2200 + i}`,
  expiresInDays: [5, 9, 12, 18, 25, 28, 40, 55, 62, 80, 88, 95][i],
}));

// ---- Finance exceptions / disputes (spec §23, §25) -------------------------
export const PAYMENT_EXCEPTIONS: PaymentException[] = [
  { id: "pex_01", type: "payment_no_appointment", paymentId: PAYMENTS[1]?.id, amountUSD: 80, currency: "USD", detail: "Provider shows a successful charge with no matching confirmed appointment.", status: "open", createdAt: iso(1) },
  { id: "pex_02", type: "duplicate_payment", paymentId: PAYMENTS[2]?.id, amountUSD: 65, currency: "USD", detail: "Two successful charges within 40 seconds for the same booking.", status: "investigating", createdAt: iso(6) },
  { id: "pex_03", type: "payment_stuck", paymentId: PAYMENTS[3]?.id, amountUSD: 120, currency: "INR", detail: "Payment in 'processing' for over 2 hours.", status: "open", createdAt: iso(3) },
  { id: "pex_04", type: "amount_mismatch", paymentId: PAYMENTS[4]?.id, amountUSD: 90, currency: "USD", detail: "Captured amount differs from booking total by $5.", status: "resolved", createdAt: iso(30) },
];

export const DISPUTES: Dispute[] = [
  { id: "dsp_01", provider: "stripe", paymentId: PAYMENTS[5]?.id ?? "pay", clientName: "Rohan M.", amountUSD: 80, currency: "USD", reason: "Product not received", status: "evidence_required", responseBy: isoAhead(120), createdAt: iso(20) },
  { id: "dsp_02", provider: "razorpay", paymentId: PAYMENTS[6]?.id ?? "pay", clientName: "Kiran V.", amountUSD: 1500, currency: "INR", reason: "Unrecognized charge", status: "under_review", responseBy: isoAhead(48), createdAt: iso(70) },
];

// ---- Commissions (spec §26) ------------------------------------------------
export const COMMISSION_RULES: CommissionRule[] = [
  { id: "cm_global", scope: "global", pct: 20, effectiveFrom: iso(24 * 200), active: true },
  { id: "cm_th1", scope: "therapist", scopeId: PUBLISHED_THERAPISTS[4]?.id, pct: 15, effectiveFrom: iso(24 * 60), active: true },
  { id: "cm_svc", scope: "service", scopeId: "couples", pct: 22, effectiveFrom: iso(24 * 90), active: true },
];

// ---- Payout batches (spec §27) ---------------------------------------------
export const PAYOUT_BATCHES: PayoutBatch[] = [
  { id: "PB-2026-12", period: "Dec 1–15, 2026", therapistCount: 86, grossUSD: 51200, adjustmentsUSD: -10000, netUSD: 41200, currency: "USD", status: "available", scheduledFor: isoAhead(72), createdAt: iso(5) },
  { id: "PB-2026-11B", period: "Nov 16–30, 2026", therapistCount: 82, grossUSD: 48900, adjustmentsUSD: -9780, netUSD: 39120, currency: "USD", status: "paid", scheduledFor: iso(240), createdAt: iso(260) },
  { id: "PB-2026-11A", period: "Nov 1–15, 2026", therapistCount: 79, grossUSD: 47100, adjustmentsUSD: -9420, netUSD: 37680, currency: "USD", status: "failed", scheduledFor: iso(600), createdAt: iso(620) },
];

// ---- Reconciliation (spec §28) ---------------------------------------------
export const RECONCILIATION: ReconciliationRecord[] = PAYMENTS.slice(0, 14).map((p, i) => ({
  id: `rc_${i + 1}`,
  internalRef: p.id,
  providerRef: i % 7 === 3 ? undefined : `ch_${p.id.slice(-6)}`,
  amountUSD: p.totalUSD,
  currency: p.currency,
  state: (["matched", "matched", "matched", "missing_provider", "matched", "amount_mismatch", "matched", "matched", "duplicate", "matched", "matched", "currency_mismatch", "matched", "unresolved"] as const)[i],
}));

// ---- Communications (spec §30–33) ------------------------------------------
export const COMM_TEMPLATES: CommunicationTemplate[] = [
  { id: "tpl_welcome_c", name: "Client welcome", channel: "email", category: "client", subject: "Welcome to India Therapist, {{client_first_name}}", body: "Hi {{client_first_name}}, welcome! You can book sessions in your own timezone.", variables: ["client_first_name"], state: "published", updatedAt: iso(240) },
  { id: "tpl_booking", name: "Booking confirmation", channel: "email", category: "client", subject: "Your session with {{therapist_name}} is confirmed", body: "Your {{appointment_date}} session at {{appointment_time}} ({{appointment_timezone}}) is confirmed. Ref {{appointment_reference}}.", variables: ["therapist_name","appointment_date","appointment_time","appointment_timezone","appointment_reference"], state: "published", updatedAt: iso(120) },
  { id: "tpl_missing_docs", name: "Missing documentation", channel: "email", category: "therapist", subject: "Action needed on your application", body: "Hi {{therapist_name}}, we need an updated document: {{application_status}}.", variables: ["therapist_name","application_status"], state: "published", updatedAt: iso(300) },
  { id: "tpl_payout", name: "Payout confirmation", channel: "email", category: "therapist", subject: "Your payout of {{payment_amount}} {{payment_currency}} is on the way", body: "Your payout has been processed.", variables: ["payment_amount","payment_currency"], state: "published", updatedAt: iso(80) },
  { id: "tpl_reminder_sms", name: "Session reminder (SMS)", channel: "sms", category: "client", subject: "", body: "Reminder: your session is at {{appointment_time}} {{appointment_timezone}}.", variables: ["appointment_time","appointment_timezone"], state: "draft", updatedAt: iso(10) },
];

const commRecipients = ["Ananya S.", "Rohan M.", "Divya P.", PUBLISHED_THERAPISTS[4]?.displayName ?? "Therapist", "Kiran V."];
export const COMM_EVENTS: CommunicationEvent[] = Array.from({ length: 22 }).map((_, i) => {
  const ch = (["email","email","email","sms","push","whatsapp","in_app"] as const)[i % 7];
  const st = (["delivered","delivered","sent","failed","delivered","bounced","queued","delivered"] as const)[i % 8];
  return {
    id: `ce_${1000 + i}`, channel: ch, recipient: commRecipients[i % commRecipients.length],
    recipientType: i % 3 === 0 ? "therapist" : "client", subject: ["Booking confirmation","Session reminder","Payment receipt","Payout confirmation","Welcome"][i % 5],
    templateId: COMM_TEMPLATES[i % COMM_TEMPLATES.length].id, status: st, retries: st === "failed" ? 2 : 0,
    failureReason: st === "failed" ? "Mailbox unavailable (simulated)" : st === "bounced" ? "Hard bounce (simulated)" : undefined,
    createdAt: iso(i * 2),
  };
});

// ---- Integration health (spec §44) -----------------------------------------
export const INTEGRATIONS: IntegrationHealth[] = [
  { id: "web", name: "Web application", category: "app", status: "operational", responseMs: 120, errorRatePct: 0.2, lastSuccess: iso(0.01) },
  { id: "android", name: "Android application", category: "app", status: "not_connected" },
  { id: "ios", name: "iOS application", category: "app", status: "not_connected" },
  { id: "auth", name: "Authentication", category: "core", status: "not_connected" },
  { id: "db", name: "Database", category: "infra", status: "not_connected" },
  { id: "booking", name: "Booking service", category: "core", status: "operational", responseMs: 95, errorRatePct: 0.1 },
  { id: "payment", name: "Payment service", category: "payment", status: "degraded", responseMs: 640, errorRatePct: 3.4, lastFailure: iso(2) },
  { id: "stripe", name: "Stripe", category: "payment", status: "not_connected" },
  { id: "razorpay", name: "Razorpay", category: "payment", status: "not_connected" },
  { id: "video", name: "Video consultation provider", category: "comms", status: "not_connected" },
  { id: "email", name: "Email service", category: "comms", status: "not_connected" },
  { id: "sms", name: "SMS service", category: "comms", status: "not_connected" },
  { id: "whatsapp", name: "WhatsApp service", category: "comms", status: "not_connected" },
  { id: "push", name: "Push notifications", category: "comms", status: "not_connected" },
  { id: "ai", name: "AI document screening", category: "ai", status: "not_connected" },
  { id: "storage", name: "Document storage", category: "infra", status: "not_connected" },
  { id: "search", name: "Search service", category: "core", status: "operational", responseMs: 60, errorRatePct: 0 },
];

// ---- Error groups & incidents (spec §45, §46) ------------------------------
export const ERROR_GROUPS: ErrorGroup[] = [
  { id: "err_01", category: "Payment error", message: "Checkout: provider timeout on mobile web", screen: "/client/checkout", severity: "critical", count: 42, firstSeen: iso(4), lastSeen: iso(0.2), status: "investigating", assignedTo: "Tech Ops Bot", correlationId: "cor_8842" },
  { id: "err_02", category: "Booking error", message: "Slot reservation race on high demand", screen: "/client/booking", severity: "error", count: 18, firstSeen: iso(10), lastSeen: iso(1), status: "new", correlationId: "cor_8810" },
  { id: "err_03", category: "Video connection error", message: "Waiting room: reconnect loop", screen: "/client/sessions/:id/waiting-room", severity: "error", count: 9, firstSeen: iso(30), lastSeen: iso(5), status: "new" },
  { id: "err_04", category: "Form validation problem", message: "Onboarding: date field rejects valid input", screen: "/professional/onboarding", severity: "warning", count: 6, firstSeen: iso(48), lastSeen: iso(12), status: "resolved" },
  { id: "err_05", category: "Search error", message: "Marketplace: empty results on combined filters", screen: "/therapists", severity: "warning", count: 4, firstSeen: iso(70), lastSeen: iso(20), status: "new" },
];

export const INCIDENTS: TechnicalIncident[] = [
  { id: "INC-204", title: "Elevated checkout errors on mobile web", area: "Payments", severity: "sev2", status: "mitigating", startedAt: iso(3), owner: "Tech Ops Bot", impact: "~8% of mobile checkouts failing", affectedCount: 42, relatedErrorIds: ["err_01"], relatedTicketIds: ["TKT-10231"], updates: [{ at: iso(3), status: "detected", note: "Error rate alarm triggered." }, { at: iso(2.5), status: "investigating", note: "Correlated with provider timeouts." }, { at: iso(1), status: "mitigating", note: "Retrying with backoff; monitoring." }] },
  { id: "INC-203", title: "Onboarding date field rejects valid dates", area: "Onboarding", severity: "sev4", status: "resolved", startedAt: iso(48), owner: "Tech Ops Bot", impact: "Minor — some applicants blocked", affectedCount: 6, relatedErrorIds: ["err_04"], relatedTicketIds: [], updates: [{ at: iso(48), status: "detected", note: "Reported via support." }, { at: iso(40), status: "resolved", note: "Validation fixed." }] },
];

// ---- Automations & jobs (spec §47, §48) ------------------------------------
export const AUTOMATIONS: AutomationRule[] = [
  { id: "ar_01", name: "Application submitted → review task", trigger: "Therapist application submitted", conditions: [], actions: ["Create review task", "Notify verification team", "Send applicant acknowledgment"], active: true, lastRun: iso(6), runCount: 128 },
  { id: "ar_02", name: "Registration expiring → remind", trigger: "Registration approaching expiration", conditions: ["< 30 days"], actions: ["Notify therapist", "Create renewal task", "Escalate if unresolved"], active: true, lastRun: iso(10), runCount: 54 },
  { id: "ar_03", name: "Appointment confirmed → reminders", trigger: "Appointment confirmed", conditions: [], actions: ["Client confirmation", "Therapist confirmation", "Schedule reminder events"], active: true, lastRun: iso(0.5), runCount: 940 },
  { id: "ar_04", name: "Payment without booking → reconcile", trigger: "Payment successful but booking missing", conditions: [], actions: ["Create reconciliation exception", "Notify finance", "Prevent duplicate processing"], active: true, lastRun: iso(1), runCount: 7 },
  { id: "ar_05", name: "Support ticket overdue → escalate", trigger: "Support ticket overdue", conditions: ["Past SLA"], actions: ["Notify assigned agent", "Escalate per rules"], active: true, lastRun: iso(2), runCount: 33 },
  { id: "ar_06", name: "Payout failure → finance task", trigger: "Payout failure", conditions: [], actions: ["Create finance task", "Notify therapist", "Show in payout dashboard"], active: false, lastRun: iso(240), runCount: 4 },
];

export const AUTOMATION_RUNS: AutomationExecution[] = [
  { id: "ax_01", ruleId: "ar_03", at: iso(0.5), triggerReceived: "Appointment ap_55 confirmed", actionsExecuted: ["Client confirmation", "Therapist confirmation", "Schedule reminders"], actionsSkipped: [] },
  { id: "ax_02", ruleId: "ar_04", at: iso(1), triggerReceived: "Payment pay_99 without booking", actionsExecuted: ["Create reconciliation exception", "Notify finance"], actionsSkipped: ["Prevent duplicate (already flagged)"] },
  { id: "ax_03", ruleId: "ar_05", at: iso(2), triggerReceived: "Ticket TKT-10224 overdue", actionsExecuted: ["Notify agent", "Escalate to technical"], actionsSkipped: [] },
];

export const SCHEDULED_JOBS: ScheduledJob[] = [
  { id: "job_reminders", name: "Appointment reminders", schedule: "Every 15 min", lastRun: iso(0.2), nextRun: isoAhead(0.05), durationMs: 820, status: "success", processed: 48, errors: 0, retries: 0 },
  { id: "job_renewals", name: "Credential renewal checks", schedule: "Daily 02:00 IST", lastRun: iso(8), nextRun: isoAhead(16), durationMs: 1400, status: "success", processed: 12, errors: 0, retries: 0 },
  { id: "job_reconcile", name: "Payment reconciliation", schedule: "Hourly", lastRun: iso(0.6), nextRun: isoAhead(0.4), durationMs: 2100, status: "failed", processed: 120, errors: 3, retries: 1 },
  { id: "job_payouts", name: "Payout preparation", schedule: "Weekly Mon 06:00 IST", lastRun: iso(60), nextRun: isoAhead(100), durationMs: 5400, status: "success", processed: 86, errors: 0, retries: 0 },
  { id: "job_sla", name: "Support SLA checks", schedule: "Every 10 min", lastRun: iso(0.1), nextRun: isoAhead(0.07), durationMs: 300, status: "success", processed: 61, errors: 0, retries: 0 },
  { id: "job_release", name: "Expired reservation release", schedule: "Every 5 min", lastRun: iso(0.05), nextRun: isoAhead(0.03), durationMs: 150, status: "running", processed: 5, errors: 0, retries: 0 },
];

export const FEATURE_FLAGS: FeatureFlag[] = [
  { id: "ff_client_reg", label: "Client registration", area: "Auth", enabled: true, scope: "global", updatedAt: iso(300) },
  { id: "ff_th_reg", label: "Therapist registration", area: "Auth", enabled: true, scope: "global", updatedAt: iso(300) },
  { id: "ff_reviews", label: "Public reviews", area: "Reviews", enabled: true, scope: "global", updatedAt: iso(200) },
  { id: "ff_new_bookings", label: "New bookings", area: "Booking", enabled: true, scope: "global", updatedAt: iso(100) },
  { id: "ff_packages", label: "Session packages", area: "Booking", enabled: true, scope: "global", updatedAt: iso(100) },
  { id: "ff_stripe", label: "Stripe payment simulation", area: "Payments", enabled: true, scope: "global", updatedAt: iso(50) },
  { id: "ff_razorpay", label: "Razorpay payment simulation", area: "Payments", enabled: true, scope: "global", updatedAt: iso(50) },
  { id: "ff_video", label: "Video session simulation", area: "Sessions", enabled: true, scope: "global", updatedAt: iso(50) },
  { id: "ff_messaging", label: "Messaging", area: "Messaging", enabled: true, scope: "global", updatedAt: iso(50) },
  { id: "ff_referral", label: "Referral program", area: "Growth", enabled: false, scope: "global", updatedAt: iso(20) },
];

// ---- Content & privacy (spec §42, §51) -------------------------------------
export const CONTENT_RECORDS: ContentRecord[] = [
  { id: "cnt_home", title: "Homepage", type: "page", state: "published", author: "Content Manager", slug: "/", updatedAt: iso(200), excerpt: "Culturally-aware mental health care." },
  { id: "cnt_blog1", title: "Understanding NRI adjustment stress", type: "blog", state: "published", author: "Content Manager", slug: "/blogs/nri-adjustment", updatedAt: iso(120) },
  { id: "cnt_blog2", title: "How to choose a therapist", type: "blog", state: "review", author: "Content Manager", slug: "/blogs/choosing-a-therapist", updatedAt: iso(20) },
  { id: "cnt_faq", title: "Booking & payments FAQ", type: "faq", state: "published", author: "Support", slug: "/help/booking-payments", updatedAt: iso(80) },
  { id: "cnt_ann", title: "Scheduled maintenance notice", type: "announcement", state: "scheduled", author: "Tech Ops", slug: "/announcements/maintenance", updatedAt: iso(5) },
  { id: "cnt_pol", title: "Privacy Policy v3", type: "policy", state: "draft", author: "Legal (placeholder)", slug: "/privacy", updatedAt: iso(10) },
];

export const PRIVACY_REQUESTS: PrivacyRequest[] = [
  { id: "PR-501", type: "access", requesterType: "client", requesterName: "Ananya S.", status: "under_review", dueAt: isoAhead(72), assignedTo: "Priya Menon", createdAt: iso(48) },
  { id: "PR-500", type: "deletion", requesterType: "client", requesterName: "Rohan M.", status: "identity_pending", dueAt: isoAhead(240), createdAt: iso(20) },
  { id: "PR-499", type: "review_removal", requesterType: "therapist", requesterName: "Nisha Nair", status: "completed", dueAt: iso(100), assignedTo: "Dr. Leela Varma", createdAt: iso(300) },
  { id: "PR-498", type: "marketing_withdrawal", requesterType: "client", requesterName: "Divya P.", status: "completed", dueAt: iso(200), createdAt: iso(260) },
];

// ---- Derived finance snapshot (spec §7, §22) -------------------------------
// Scaled to the marketplace's booking value so the command center reads
// coherently (the seed PAYMENTS array is a small sample for detail views).
export function financeSnapshot(commissionPct = 20) {
  const gross = businessOverview().bookingValueUSD; // GMV
  const collected = Math.round(gross * 0.86); // ~86% collection rate
  const failed = Math.round(gross * 0.04);
  const commission = Math.round(collected * (commissionPct / 100));
  const therapistEarnings = collected - commission;
  const processorFees = Math.round(collected * 0.029);
  const refunds = Math.round(collected * 0.03);
  const net = commission - processorFees - Math.round(refunds * (commissionPct / 100));
  return { gross, collected, failed, commission, therapistEarnings, processorFees, refunds, net, outstandingPayouts: 41200, pendingSettlements: 8600 };
}

// ---- Business overview counts (spec §7) ------------------------------------
export function businessOverview() {
  const publishedTherapists = PUBLISHED_THERAPISTS.length;
  const accepting = PUBLISHED_THERAPISTS.filter((t) => (t as any).acceptingNewClients !== false).length;
  return {
    totalClients: 1180,
    activeClients: 742,
    newClients7d: 63,
    totalTherapists: THERAPISTS.length,
    publishedTherapists,
    pendingApplications: APPLICATIONS.filter((a) => ["submitted", "automated_screening", "additional_documents_required", "human_review_required", "appeal_submitted"].includes(a.state)).length,
    awaitingVerification: CREDENTIAL_REVIEWS.filter((c) => c.status !== "verified").length,
    acceptingTherapists: accepting,
    totalBookings: 4820,
    completedSessions: 3910,
    repeatBookings: 2140,
    bookingValueUSD: 318400,
  };
}

// ---- Today's operations (spec §7) ------------------------------------------
export const TODAY_OPS = {
  scheduledToday: 128, nextHour: 9, inProgress: 6, completedToday: 71,
  waitingParticipants: 2, delayed: 1, cancelled: 4, clientNoShows: 3, therapistNoShows: 1,
  connectionProblems: 2, failedPayments: 5, pendingRefunds: 3, openSupport: 14, applicationsToReview: 3,
};

export const DEPARTMENTS = ["Leadership", "Operations", "Support", "Trust", "Finance", "Growth", "Clinical Governance", "Engineering"];
export { agentNames };
