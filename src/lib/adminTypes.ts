// ============================================================================
// India Therapist 2.0 — Admin Panel data models (Phase 1.2)
// Frontend-only demonstration. These extend (never duplicate) the shared models
// in types.ts. Shared marketplace records (appointments, payments, refunds,
// reviews, notifications) remain in the main store; these are admin-operational.
// ============================================================================
import type { UserRole } from "./types";

// ---- Roles & permissions (spec §6, §52) -----------------------------------
export type AdminRoleId =
  | "super_admin"
  | "operations_manager"
  | "support_agent"
  | "onboarding_specialist"
  | "credential_verifier"
  | "finance_manager"
  | "safety_reviewer"
  | "marketing_manager"
  | "content_manager"
  | "technical_admin"
  | "read_only_analyst";

export type PermissionArea =
  | "clients" | "therapists" | "applications" | "verification" | "appointments"
  | "live_ops" | "support" | "complaints" | "privacy" | "finance" | "refunds"
  | "payouts" | "commissions" | "reconciliation" | "communications" | "reviews"
  | "marketplace" | "growth" | "content" | "system" | "errors" | "incidents"
  | "automations" | "team" | "roles" | "approvals" | "audit" | "settings";

export type PermissionVerb =
  | "view" | "create" | "edit" | "approve" | "reject" | "refund"
  | "manage_payouts" | "export" | "configure" | "manage_access";

export interface AdminRole {
  id: AdminRoleId;
  name: string;
  description: string;
  /** area -> allowed verbs. "*" area means all areas. */
  permissions: Partial<Record<PermissionArea | "*", PermissionVerb[] | "*">>;
  custom?: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  roleId: AdminRoleId;
  department: string;
  status: "active" | "invited" | "suspended";
  lastLogin?: string;
  openTasks: number;
  assignedTickets: number;
  mfaEnabled: boolean;
}

// ---- Action Center / tasks & approvals (spec §8, §53) ----------------------
export type TaskCategory =
  | "application" | "verification" | "credential_expiry" | "payment_failure"
  | "refund" | "payout_failure" | "session_delay" | "support" | "complaint"
  | "review" | "comms_failure" | "privacy" | "incident";

export interface AdminTask {
  id: string;
  category: TaskCategory;
  title: string;
  relatedId?: string;
  relatedType?: string;
  priority: "low" | "normal" | "high" | "urgent" | "critical";
  createdAt: string;
  dueAt?: string;
  assignedTo?: string;
  status: "open" | "assigned" | "in_progress" | "resolved" | "escalated";
  recommended?: string;
  notes: { by: string; text: string; at: string }[];
}

export type ApprovalType =
  | "high_value_refund" | "payout_batch" | "commission_change" | "credential_approval"
  | "therapist_suspension" | "data_export" | "account_deletion" | "policy_publication"
  | "feature_disable";

export interface ApprovalRequest {
  id: string;
  type: ApprovalType;
  summary: string;
  requestedBy: string;
  approver?: string;
  amountUSD?: number;
  threshold?: number;
  status: "pending" | "approved" | "rejected" | "cancelled" | "expired";
  createdAt: string;
  decidedAt?: string;
  reason?: string;
}

// ---- Support (cross-portal, spec §17–20, §32) ------------------------------
export type TicketRequester = "client" | "therapist";
export type TicketPriority = "low" | "normal" | "high" | "urgent" | "critical";
export type TicketStatus =
  | "new" | "open" | "assigned" | "in_progress" | "awaiting_client"
  | "awaiting_therapist" | "awaiting_finance" | "awaiting_technical"
  | "escalated" | "resolved" | "closed" | "reopened";

export interface TicketMessage {
  id: string;
  author: string;
  authorRole: UserRole | "system";
  text: string;
  at: string;
  internal?: boolean; // internal note vs reply visible to user
}

export interface AdminTicket {
  id: string;
  requester: TicketRequester;
  requesterId: string;
  requesterName: string;
  category: string;
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  channel: "in_app" | "email" | "web_form" | "whatsapp";
  relatedAppointmentId?: string;
  relatedPaymentId?: string;
  relatedApplicationId?: string;
  assignedTo?: string;
  queue: "client" | "therapist" | "finance" | "technical" | "verification" | "safety";
  tags: string[];
  createdAt: string;
  updatedAt: string;
  firstResponseAt?: string;
  resolvedAt?: string;
  slaDueAt?: string;
  satisfaction?: number;
  messages: TicketMessage[];
}

// ---- Trust & safety (spec §21) ---------------------------------------------
export type ComplaintCategory =
  | "professional_misconduct" | "inappropriate_communication" | "discrimination"
  | "boundary_violation" | "misrepresentation" | "unauthorized_disclosure"
  | "client_harassment" | "therapist_harassment" | "suspicious_financial"
  | "safety_concern" | "other";

export interface SafetyCase {
  id: string;
  category: ComplaintCategory;
  severity: "low" | "medium" | "high" | "critical";
  status:
    | "submitted" | "initial_assessment" | "assigned" | "under_investigation"
    | "info_required" | "interim_action" | "decision_pending" | "resolved"
    | "appeal" | "closed";
  subjectType: "therapist" | "client";
  subjectId: string;
  summary: string;
  assignedTo?: string;
  createdAt: string;
  restricted: true;
  timeline: { at: string; event: string; by?: string }[];
}

// ---- Credential verification (spec §13) ------------------------------------
export type CredentialStatus =
  | "not_reviewed" | "screening_done" | "clarification_required"
  | "authority_pending" | "verified" | "unable_to_verify" | "expired" | "rejected";

export interface CredentialReview {
  id: string;
  applicationId: string;
  therapistName: string;
  docType: string;
  status: CredentialStatus;
  checks: { label: string; result: "pass" | "warn" | "fail" | "pending"; extracted?: string; claimed?: string }[];
  reviewerNotes?: string;
  expiresAt?: string;
}

// ---- Finance (spec §22–28) -------------------------------------------------
export type PaymentExceptionType =
  | "payment_no_appointment" | "appointment_no_payment" | "duplicate_payment"
  | "payment_stuck" | "amount_mismatch" | "currency_mismatch" | "failed"
  | "missing_receipt" | "refund_inconsistency";

export interface PaymentException {
  id: string;
  type: PaymentExceptionType;
  paymentId?: string;
  appointmentId?: string;
  amountUSD?: number;
  currency?: string;
  detail: string;
  status: "open" | "investigating" | "resolved";
  createdAt: string;
}

export interface Dispute {
  id: string;
  provider: "stripe" | "razorpay";
  paymentId: string;
  clientName: string;
  amountUSD: number;
  currency: string;
  reason: string;
  status: "open" | "evidence_required" | "evidence_prepared" | "under_review" | "won" | "lost" | "withdrawn" | "closed";
  appointmentId?: string;
  responseBy: string;
  createdAt: string;
}

export interface CommissionRule {
  id: string;
  scope: "global" | "therapist" | "service";
  scopeId?: string;
  pct: number;
  fixedUSD?: number;
  effectiveFrom: string;
  effectiveTo?: string;
  active: boolean;
}

export interface PayoutBatch {
  id: string;
  period: string;
  therapistCount: number;
  grossUSD: number;
  adjustmentsUSD: number;
  netUSD: number;
  currency: string;
  status: "draft" | "available" | "approved" | "processing" | "paid" | "failed" | "on_hold";
  scheduledFor: string;
  createdAt: string;
}

export interface ReconciliationRecord {
  id: string;
  internalRef: string;
  providerRef?: string;
  amountUSD: number;
  currency: string;
  state: "matched" | "missing_provider" | "missing_internal" | "amount_mismatch" | "currency_mismatch" | "duplicate" | "unresolved" | "resolved";
  note?: string;
}

// ---- Communications (spec §30–33) ------------------------------------------
export type CommChannel = "email" | "sms" | "whatsapp" | "push" | "in_app";
export type CommStatus = "draft" | "queued" | "scheduled" | "sent" | "delivered" | "failed" | "bounced" | "cancelled";

export interface CommunicationTemplate {
  id: string;
  name: string;
  channel: CommChannel;
  category: "client" | "therapist" | "admin";
  subject: string;
  body: string;
  variables: string[];
  state: "draft" | "published";
  updatedAt: string;
}

export interface CommunicationEvent {
  id: string;
  channel: CommChannel;
  recipient: string;
  recipientType: "client" | "therapist" | "admin";
  subject: string;
  templateId?: string;
  relatedId?: string;
  status: CommStatus;
  retries: number;
  failureReason?: string;
  createdAt: string;
  scheduledFor?: string;
}

// ---- Technical ops (spec §44–49) -------------------------------------------
export interface IntegrationHealth {
  id: string;
  name: string;
  category: "app" | "core" | "payment" | "comms" | "ai" | "infra";
  status: "operational" | "degraded" | "partial_outage" | "major_outage" | "maintenance" | "not_connected";
  responseMs?: number;
  errorRatePct?: number;
  lastSuccess?: string;
  lastFailure?: string;
}

export type ErrorSeverity = "info" | "warning" | "error" | "critical";
export interface ErrorGroup {
  id: string;
  category: string;
  message: string;
  screen: string;
  severity: ErrorSeverity;
  count: number;
  firstSeen: string;
  lastSeen: string;
  status: "new" | "investigating" | "resolved" | "reopened";
  assignedTo?: string;
  correlationId?: string;
}

export interface TechnicalIncident {
  id: string;
  title: string;
  area: string;
  severity: "sev1" | "sev2" | "sev3" | "sev4";
  status: "detected" | "investigating" | "identified" | "mitigating" | "monitoring" | "resolved";
  startedAt: string;
  owner?: string;
  impact: string;
  affectedCount: number;
  relatedErrorIds: string[];
  relatedTicketIds: string[];
  updates: { at: string; status: string; note: string }[];
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  conditions: string[];
  actions: string[];
  scopeRole?: string;
  active: boolean;
  lastRun?: string;
  runCount: number;
}

export interface AutomationExecution {
  id: string;
  ruleId: string;
  at: string;
  triggerReceived: string;
  actionsExecuted: string[];
  actionsSkipped: string[];
  error?: string;
}

export interface ScheduledJob {
  id: string;
  name: string;
  schedule: string;
  lastRun?: string;
  nextRun: string;
  durationMs?: number;
  status: "idle" | "running" | "success" | "failed" | "paused";
  processed: number;
  errors: number;
  retries: number;
}

export interface FeatureFlag {
  id: string;
  label: string;
  area: string;
  enabled: boolean;
  scope: "global" | "country";
  scopeValue?: string;
  updatedAt: string;
}

// ---- Content & governance (spec §42, §50, §51) -----------------------------
export interface ContentRecord {
  id: string;
  title: string;
  type: "page" | "blog" | "faq" | "announcement" | "policy";
  state: "draft" | "review" | "approved" | "published" | "scheduled" | "archived";
  author: string;
  slug: string;
  updatedAt: string;
  excerpt?: string;
}

export interface PrivacyRequest {
  id: string;
  type: "access" | "correction" | "deletion" | "marketing_withdrawal" | "review_removal" | "preference_change" | "complaint";
  requesterType: "client" | "therapist";
  requesterName: string;
  status: "submitted" | "identity_pending" | "under_review" | "info_required" | "approved" | "rejected" | "processing" | "completed" | "closed";
  dueAt: string;
  assignedTo?: string;
  createdAt: string;
}

// ---- Demo scenarios (spec §60) ---------------------------------------------
export type DemoScenario =
  | "normal" | "payment_failure" | "video_issue" | "application_backlog"
  | "support_backlog" | "payout_failure" | "credential_expiry"
  | "high_demand" | "comms_failure" | "major_incident";
