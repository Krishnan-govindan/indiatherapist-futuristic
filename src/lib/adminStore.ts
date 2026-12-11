// ============================================================================
// India Therapist 2.0 — Admin Panel store (Phase 1.2)
// Admin auth + admin-operational collections. Shared marketplace records live in
// the main store (useStore); this store references them via helpers. Support
// tickets live HERE so they can be created from the client/therapist portals and
// answered in the admin inbox (cross-portal, spec §17, §59).
// ============================================================================
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AdminRoleId, AdminUser, AdminTask, ApprovalRequest, AdminTicket, TicketMessage,
  TicketStatus, TicketPriority, SafetyCase, CredentialReview, PaymentException,
  Dispute, CommissionRule, PayoutBatch, ReconciliationRecord, CommunicationTemplate,
  CommunicationEvent, IntegrationHealth, ErrorGroup, TechnicalIncident, AutomationRule,
  AutomationExecution, ScheduledJob, FeatureFlag, ContentRecord, PrivacyRequest, DemoScenario,
} from "./adminTypes";
import {
  ADMIN_TEAM, ADMIN_TASKS, APPROVALS, SEED_TICKETS, SAFETY_CASES, CREDENTIAL_REVIEWS,
  PAYMENT_EXCEPTIONS, DISPUTES, COMMISSION_RULES, PAYOUT_BATCHES, RECONCILIATION,
  COMM_TEMPLATES, COMM_EVENTS, INTEGRATIONS, ERROR_GROUPS, INCIDENTS, AUTOMATIONS,
  AUTOMATION_RUNS, SCHEDULED_JOBS, FEATURE_FLAGS, CONTENT_RECORDS, PRIVACY_REQUESTS,
} from "./adminData";
import { useStore } from "./store";

const toast = (title: string, variant: "success" | "error" | "info" | "warning" = "success") =>
  useStore.getState().pushToast({ title, variant });

let seq = 0;
const uid = (p: string) => `${p}_${Date.now().toString(36)}${(++seq).toString(36)}`;
const nowISO = () => new Date().toISOString();

interface AdminState {
  // Auth (simulated, demo-only — NOT production security, spec §6)
  adminAuthed: boolean;
  adminRole: AdminRoleId;
  adminName: string;
  adminEmail: string;
  mfaPending: boolean;

  // Chrome
  adminTimezone: string;
  reportingCurrency: string;
  dateRange: string;
  demoScenario: DemoScenario;

  // Collections
  team: AdminUser[];
  tasks: AdminTask[];
  approvals: ApprovalRequest[];
  tickets: AdminTicket[];
  safetyCases: SafetyCase[];
  credentialReviews: CredentialReview[];
  paymentExceptions: PaymentException[];
  disputes: Dispute[];
  commissionRules: CommissionRule[];
  payoutBatches: PayoutBatch[];
  reconciliation: ReconciliationRecord[];
  commTemplates: CommunicationTemplate[];
  commEvents: CommunicationEvent[];
  integrations: IntegrationHealth[];
  errorGroups: ErrorGroup[];
  incidents: TechnicalIncident[];
  automations: AutomationRule[];
  automationRuns: AutomationExecution[];
  scheduledJobs: ScheduledJob[];
  featureFlags: FeatureFlag[];
  contentRecords: ContentRecord[];
  privacyRequests: PrivacyRequest[];

  // Auth actions
  login: (email: string) => void;
  verifyMfa: () => void;
  logout: () => void;
  setAdminRole: (r: AdminRoleId) => void;
  setAdminTimezone: (tz: string) => void;
  setReportingCurrency: (c: string) => void;
  setDateRange: (r: string) => void;
  setDemoScenario: (s: DemoScenario) => void;

  // Tasks / approvals
  assignTask: (id: string, to: string) => void;
  setTaskPriority: (id: string, p: AdminTask["priority"]) => void;
  addTaskNote: (id: string, text: string) => void;
  resolveTask: (id: string) => void;
  escalateTask: (id: string) => void;
  decideApproval: (id: string, decision: "approved" | "rejected", reason?: string) => void;

  // Tickets (cross-portal)
  createTicket: (t: Partial<AdminTicket> & { requester: AdminTicket["requester"]; requesterId: string; requesterName: string; subject: string; category: string }) => AdminTicket;
  replyTicket: (id: string, text: string, internal?: boolean) => void;
  assignTicket: (id: string, to: string) => void;
  setTicketStatus: (id: string, status: TicketStatus) => void;
  setTicketPriority: (id: string, p: TicketPriority) => void;
  escalateTicket: (id: string, queue: AdminTicket["queue"]) => void;
  rateTicket: (id: string, score: number) => void;

  // Safety / privacy / credentials
  updateSafetyCase: (id: string, patch: Partial<SafetyCase>) => void;
  updatePrivacyRequest: (id: string, status: PrivacyRequest["status"]) => void;
  setCredentialStatus: (id: string, status: CredentialReview["status"]) => void;

  // Finance
  resolveException: (id: string) => void;
  setDisputeStatus: (id: string, status: Dispute["status"]) => void;
  addCommissionRule: (r: Omit<CommissionRule, "id">) => void;
  setPayoutBatchStatus: (id: string, status: PayoutBatch["status"]) => void;
  resolveReconciliation: (id: string, note?: string) => void;

  // Technical
  toggleFlag: (id: string) => void;
  runJob: (id: string) => void;
  setJobStatus: (id: string, status: ScheduledJob["status"]) => void;
  setErrorStatus: (id: string, status: ErrorGroup["status"]) => void;
  createIncident: (i: Partial<TechnicalIncident> & { title: string; area: string }) => void;
  addIncidentUpdate: (id: string, status: string, note: string) => void;
  toggleAutomation: (id: string) => void;

  // Content / comms
  setContentState: (id: string, state: ContentRecord["state"]) => void;
  saveTemplate: (t: CommunicationTemplate) => void;
  retryComm: (id: string) => void;

  // Governance
  inviteTeamMember: (name: string, email: string, roleId: AdminRoleId) => void;
  setTeamMemberStatus: (id: string, status: AdminUser["status"]) => void;

  resetAdmin: () => void;
}

const freshCollections = () => ({
  team: structuredClone(ADMIN_TEAM),
  tasks: structuredClone(ADMIN_TASKS),
  approvals: structuredClone(APPROVALS),
  tickets: structuredClone(SEED_TICKETS),
  safetyCases: structuredClone(SAFETY_CASES),
  credentialReviews: structuredClone(CREDENTIAL_REVIEWS),
  paymentExceptions: structuredClone(PAYMENT_EXCEPTIONS),
  disputes: structuredClone(DISPUTES),
  commissionRules: structuredClone(COMMISSION_RULES),
  payoutBatches: structuredClone(PAYOUT_BATCHES),
  reconciliation: structuredClone(RECONCILIATION),
  commTemplates: structuredClone(COMM_TEMPLATES),
  commEvents: structuredClone(COMM_EVENTS),
  integrations: structuredClone(INTEGRATIONS),
  errorGroups: structuredClone(ERROR_GROUPS),
  incidents: structuredClone(INCIDENTS),
  automations: structuredClone(AUTOMATIONS),
  automationRuns: structuredClone(AUTOMATION_RUNS),
  scheduledJobs: structuredClone(SCHEDULED_JOBS),
  featureFlags: structuredClone(FEATURE_FLAGS),
  contentRecords: structuredClone(CONTENT_RECORDS),
  privacyRequests: structuredClone(PRIVACY_REQUESTS),
});

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      adminAuthed: false,
      adminRole: "super_admin",
      adminName: "Priya Menon",
      adminEmail: "priya@admin.indiatherapist.com",
      mfaPending: false,

      adminTimezone: "UTC",
      reportingCurrency: "USD",
      dateRange: "last_30_days",
      demoScenario: "normal",

      ...freshCollections(),

      login: (email) => set({ mfaPending: true, adminEmail: email || get().adminEmail }),
      verifyMfa: () => {
        const member = get().team.find((m) => m.email === get().adminEmail);
        set({
          adminAuthed: true, mfaPending: false,
          adminRole: member?.roleId ?? get().adminRole,
          adminName: member?.name ?? get().adminName,
        });
        toast("Signed in to Admin");
      },
      logout: () => { set({ adminAuthed: false, mfaPending: false }); toast("Signed out", "info"); },
      setAdminRole: (adminRole) => {
        const member = get().team.find((m) => m.roleId === adminRole);
        set({ adminRole, adminName: member?.name ?? get().adminName, adminEmail: member?.email ?? get().adminEmail });
      },
      setAdminTimezone: (adminTimezone) => set({ adminTimezone }),
      setReportingCurrency: (reportingCurrency) => set({ reportingCurrency }),
      setDateRange: (dateRange) => set({ dateRange }),
      setDemoScenario: (demoScenario) => { set({ demoScenario }); toast(`Demo scenario: ${demoScenario.replace(/_/g, " ")}`, "info"); },

      assignTask: (id, to) => set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, assignedTo: to, status: t.status === "open" ? "assigned" : t.status } : t)) }),
      setTaskPriority: (id, priority) => set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, priority } : t)) }),
      addTaskNote: (id, text) => set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, notes: [...t.notes, { by: get().adminName, text, at: nowISO() }] } : t)) }),
      resolveTask: (id) => { set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, status: "resolved" } : t)) }); toast("Task resolved"); },
      escalateTask: (id) => { set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, status: "escalated" } : t)) }); toast("Task escalated", "warning"); },
      decideApproval: (id, decision, reason) => {
        set({ approvals: get().approvals.map((a) => (a.id === id ? { ...a, status: decision, decidedAt: nowISO(), approver: get().adminName, reason } : a)) });
        toast(decision === "approved" ? "Approved" : "Rejected", decision === "approved" ? "success" : "warning");
      },

      createTicket: (t) => {
        const id = `TKT-${10000 + Math.floor(Math.random() * 9000)}`;
        const ticket: AdminTicket = {
          id, requester: t.requester, requesterId: t.requesterId, requesterName: t.requesterName,
          category: t.category, subject: t.subject, priority: t.priority ?? "normal",
          status: "new", channel: t.channel ?? "in_app",
          relatedAppointmentId: t.relatedAppointmentId, relatedPaymentId: t.relatedPaymentId, relatedApplicationId: t.relatedApplicationId,
          queue: t.queue ?? (t.requester === "therapist" ? "therapist" : "client"),
          tags: t.tags ?? [], createdAt: nowISO(), updatedAt: nowISO(), slaDueAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
          messages: t.messages ?? [],
        };
        set({ tickets: [ticket, ...get().tickets] });
        return ticket;
      },
      replyTicket: (id, text, internal) => {
        const msg: TicketMessage = { id: uid("m"), author: get().adminName, authorRole: "support_admin", text, at: nowISO(), internal };
        set({
          tickets: get().tickets.map((t) => (t.id === id ? {
            ...t, messages: [...t.messages, msg], updatedAt: nowISO(),
            firstResponseAt: t.firstResponseAt ?? (internal ? t.firstResponseAt : nowISO()),
            status: internal ? t.status : (t.status === "new" || t.status === "open" ? "in_progress" : t.status),
          } : t)),
        });
        toast(internal ? "Internal note added" : "Reply sent");
      },
      assignTicket: (id, to) => set({ tickets: get().tickets.map((t) => (t.id === id ? { ...t, assignedTo: to, status: t.status === "new" ? "assigned" : t.status, updatedAt: nowISO() } : t)) }),
      setTicketStatus: (id, status) => { set({ tickets: get().tickets.map((t) => (t.id === id ? { ...t, status, resolvedAt: status === "resolved" ? nowISO() : t.resolvedAt, updatedAt: nowISO() } : t)) }); toast(`Ticket ${status.replace(/_/g, " ")}`); },
      setTicketPriority: (id, priority) => set({ tickets: get().tickets.map((t) => (t.id === id ? { ...t, priority, updatedAt: nowISO() } : t)) }),
      escalateTicket: (id, queue) => { set({ tickets: get().tickets.map((t) => (t.id === id ? { ...t, queue, status: "escalated", updatedAt: nowISO() } : t)) }); toast(`Escalated to ${queue}`, "warning"); },
      rateTicket: (id, satisfaction) => set({ tickets: get().tickets.map((t) => (t.id === id ? { ...t, satisfaction } : t)) }),

      updateSafetyCase: (id, patch) => set({ safetyCases: get().safetyCases.map((c) => (c.id === id ? { ...c, ...patch, timeline: patch.status ? [...c.timeline, { at: nowISO(), event: patch.status.replace(/_/g, " "), by: get().adminName }] : c.timeline } : c)) }),
      updatePrivacyRequest: (id, status) => { set({ privacyRequests: get().privacyRequests.map((p) => (p.id === id ? { ...p, status } : p)) }); toast("Privacy request updated"); },
      setCredentialStatus: (id, status) => { set({ credentialReviews: get().credentialReviews.map((c) => (c.id === id ? { ...c, status } : c)) }); toast("Credential status updated"); },

      resolveException: (id) => { set({ paymentExceptions: get().paymentExceptions.map((e) => (e.id === id ? { ...e, status: "resolved" } : e)) }); toast("Exception resolved"); },
      setDisputeStatus: (id, status) => { set({ disputes: get().disputes.map((d) => (d.id === id ? { ...d, status } : d)) }); toast("Dispute updated"); },
      addCommissionRule: (r) => { set({ commissionRules: [{ ...r, id: uid("cm") }, ...get().commissionRules] }); toast("Commission rule added"); },
      setPayoutBatchStatus: (id, status) => { set({ payoutBatches: get().payoutBatches.map((b) => (b.id === id ? { ...b, status } : b)) }); toast(`Payout batch ${status}`); },
      resolveReconciliation: (id, note) => { set({ reconciliation: get().reconciliation.map((r) => (r.id === id ? { ...r, state: "resolved", note } : r)) }); toast("Reconciled"); },

      toggleFlag: (id) => { const f = get().featureFlags.find((x) => x.id === id); set({ featureFlags: get().featureFlags.map((x) => (x.id === id ? { ...x, enabled: !x.enabled, updatedAt: nowISO() } : x)) }); toast(`${f?.label}: ${f?.enabled ? "disabled" : "enabled"}`, "info"); },
      runJob: (id) => { set({ scheduledJobs: get().scheduledJobs.map((j) => (j.id === id ? { ...j, lastRun: nowISO(), status: "success" } : j)) }); toast("Job executed (simulated)"); },
      setJobStatus: (id, status) => set({ scheduledJobs: get().scheduledJobs.map((j) => (j.id === id ? { ...j, status } : j)) }),
      setErrorStatus: (id, status) => { set({ errorGroups: get().errorGroups.map((e) => (e.id === id ? { ...e, status } : e)) }); toast("Error updated"); },
      createIncident: (i) => {
        const inc: TechnicalIncident = {
          id: `INC-${200 + get().incidents.length + 1}`, title: i.title, area: i.area,
          severity: i.severity ?? "sev3", status: "detected", startedAt: nowISO(), owner: get().adminName,
          impact: i.impact ?? "Under assessment", affectedCount: i.affectedCount ?? 0,
          relatedErrorIds: i.relatedErrorIds ?? [], relatedTicketIds: i.relatedTicketIds ?? [],
          updates: [{ at: nowISO(), status: "detected", note: "Incident created." }],
        };
        set({ incidents: [inc, ...get().incidents] }); toast("Incident created", "warning");
      },
      addIncidentUpdate: (id, status, note) => set({ incidents: get().incidents.map((inc) => (inc.id === id ? { ...inc, status: status as TechnicalIncident["status"], updates: [...inc.updates, { at: nowISO(), status, note }] } : inc)) }),
      toggleAutomation: (id) => { const a = get().automations.find((x) => x.id === id); set({ automations: get().automations.map((x) => (x.id === id ? { ...x, active: !x.active } : x)) }); toast(`Automation ${a?.active ? "paused" : "activated"}`, "info"); },

      setContentState: (id, state) => { set({ contentRecords: get().contentRecords.map((c) => (c.id === id ? { ...c, state, updatedAt: nowISO() } : c)) }); toast(`Content ${state}`); },
      saveTemplate: (t) => { const exists = get().commTemplates.some((x) => x.id === t.id); set({ commTemplates: exists ? get().commTemplates.map((x) => (x.id === t.id ? { ...t, updatedAt: nowISO() } : x)) : [{ ...t, id: uid("tpl"), updatedAt: nowISO() }, ...get().commTemplates] }); toast("Template saved"); },
      retryComm: (id) => { set({ commEvents: get().commEvents.map((e) => (e.id === id ? { ...e, status: "sent", retries: e.retries + 1, failureReason: undefined } : e)) }); toast("Delivery retried (simulated)"); },

      inviteTeamMember: (name, email, roleId) => { set({ team: [{ id: uid("au"), name, email, roleId, department: "Operations", status: "invited", openTasks: 0, assignedTickets: 0, mfaEnabled: false }, ...get().team] }); toast("Invitation sent (simulated)"); },
      setTeamMemberStatus: (id, status) => { set({ team: get().team.map((m) => (m.id === id ? { ...m, status } : m)) }); toast(`Member ${status}`); },

      resetAdmin: () => { set({ ...freshCollections() }); toast("Admin demo data reset"); },
    }),
    {
      name: "it2-admin",
      partialize: (s) => ({
        adminAuthed: s.adminAuthed,
        adminRole: s.adminRole,
        adminName: s.adminName,
        adminEmail: s.adminEmail,
        adminTimezone: s.adminTimezone,
        reportingCurrency: s.reportingCurrency,
        dateRange: s.dateRange,
      }),
    }
  )
);
