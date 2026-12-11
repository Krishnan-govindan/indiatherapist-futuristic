// ============================================================================
// Stage G — Governance (spec §52–58, Workflow J).
// Team, roles & permission matrix, approval workflows, data management.
// Frontend permissions are a demonstration, NOT production security.
// ============================================================================
import { useState } from "react";
import { Users, ShieldCheck, GitPullRequest, Database, Check, X, UserPlus, RotateCcw, Beaker } from "lucide-react";
import { PageTitle, StatCard, DataTable, type Column } from "@/components/kit";
import { Button, Badge, Card, Select, Modal, Field, Input, EmptyState, ConfirmDialog, Tabs } from "@/components/ui";
import { StatusBadge, SimulatedPill, Toolbar, RestrictedNote } from "@/components/admin/ui";
import { useAdminStore } from "@/lib/adminStore";
import { ADMIN_ROLES, PERMISSION_AREAS, can } from "@/lib/adminData";
import { formatMoney, relativeTime } from "@/lib/utils";
import type { AdminUser, ApprovalRequest, AdminRoleId } from "@/lib/adminTypes";

export function Team() {
  const admin = useAdminStore();
  const [invite, setInvite] = useState(false);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [roleId, setRoleId] = useState<AdminRoleId>("support_agent");
  const [suspend, setSuspend] = useState<AdminUser | null>(null);
  const cols: Column<AdminUser>[] = [
    { key: "name", header: "Member", render: (m) => <div><p className="text-sm font-medium">{m.name}</p><p className="text-xs text-ink-faint">{m.email}</p></div> },
    { key: "role", header: "Role", render: (m) => <Badge tone="lavender">{ADMIN_ROLES.find((r) => r.id === m.roleId)?.name ?? m.roleId}</Badge> },
    { key: "dept", header: "Department", hideOnMobile: true, render: (m) => <span className="text-sm text-ink-muted">{m.department}</span> },
    { key: "mfa", header: "MFA", hideOnMobile: true, render: (m) => m.mfaEnabled ? <Badge tone="success">On</Badge> : <Badge tone="warning">Off</Badge> },
    { key: "status", header: "Status", render: (m) => <StatusBadge status={m.status} /> },
    { key: "act", header: "", render: (m) => m.status === "active" ? <Button size="sm" variant="outline" onClick={() => setSuspend(m)}>Suspend</Button> : m.status === "suspended" ? <Button size="sm" variant="outline" onClick={() => admin.setTeamMemberStatus(m.id, "active")}>Reactivate</Button> : <Badge tone="neutral">Invited</Badge> },
  ];
  return (
    <div>
      <PageTitle title="Team Members" subtitle="Administrative users and their roles." actions={<><SimulatedPill /><Button size="sm" onClick={() => setInvite(true)}><UserPlus className="h-3.5 w-3.5" /> Invite</Button></>} />
      <DataTable columns={cols} rows={admin.team} empty={<Card className="p-10"><EmptyState icon={Users} title="No team members" /></Card>} />

      <Modal open={invite} onClose={() => setInvite(false)} title="Invite team member" size="sm">
        <div className="space-y-3">
          <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Email"><Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@admin.indiatherapist.com" /></Field>
          <Field label="Role"><Select value={roleId} onChange={(e) => setRoleId(e.target.value as AdminRoleId)}>{ADMIN_ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select></Field>
          <p className="text-xs text-ink-faint">Simulated — no real invitation email is sent. The person sets their own password and MFA on first sign-in.</p>
          <div className="flex justify-end"><Button onClick={() => { if (name && email) { admin.inviteTeamMember(name, email, roleId); setName(""); setEmail(""); setInvite(false); } }}>Send invite</Button></div>
        </div>
      </Modal>

      {suspend && <ConfirmDialog open onClose={() => setSuspend(null)} onConfirm={() => admin.setTeamMemberStatus(suspend.id, "suspended")} title={`Suspend ${suspend.name}?`} confirmLabel="Suspend" tone="danger" reasonPrompt="Reason (audited)" description="The member will lose access until reactivated." />}
    </div>
  );
}

export function Roles() {
  const [tab, setTab] = useState("matrix");
  return (
    <div>
      <PageTitle title="Roles & Permissions" subtitle="11 built-in roles with granular, area-by-area permissions." actions={<SimulatedPill />} />
      <RestrictedNote>Ordinary administrators never get unrestricted access to confidential clinical information. These checks are a demonstration of intent — real enforcement requires a production backend.</RestrictedNote>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "matrix", label: "Permission matrix" }, { value: "roles", label: "Roles", count: ADMIN_ROLES.length }]} />
      {tab === "roles" ? (
        <div className="mt-4 space-y-2">
          {ADMIN_ROLES.map((r) => (
            <Card key={r.id} className="p-4"><div className="flex items-center justify-between"><p className="text-sm font-semibold">{r.name}</p>{r.permissions["*"] ? <Badge tone="forest">Full access</Badge> : <Badge tone="neutral">{Object.keys(r.permissions).length} areas</Badge>}</div><p className="mt-1 text-sm text-ink-muted">{r.description}</p></Card>
          ))}
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-[color:var(--border)]">
          <table className="w-full min-w-[900px] text-xs">
            <thead><tr className="border-b border-[color:var(--border)] bg-sage-50 dark:bg-white/5">
              <th className="sticky left-0 bg-sage-50 p-2 text-left font-semibold dark:bg-[color:var(--surface)]">Role</th>
              {PERMISSION_AREAS.map((a) => <th key={a} className="p-2 text-center font-medium text-ink-muted" title={a}>{a.slice(0, 4)}</th>)}
            </tr></thead>
            <tbody>
              {ADMIN_ROLES.map((r) => (
                <tr key={r.id} className="border-b border-[color:var(--border)] last:border-0">
                  <td className="sticky left-0 bg-[color:var(--surface)] p-2 font-medium">{r.name}</td>
                  {PERMISSION_AREAS.map((a) => <td key={a} className="p-2 text-center">{can(r.id, a, "view") ? <Check className="mx-auto h-3.5 w-3.5 text-forest" /> : <span className="text-ink-faint">·</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function Approvals() {
  const admin = useAdminStore();
  const [decide, setDecide] = useState<{ a: ApprovalRequest; approve: boolean } | null>(null);
  const pending = admin.approvals.filter((a) => a.status === "pending");
  const decided = admin.approvals.filter((a) => a.status !== "pending");
  const cols = (rows: ApprovalRequest[], showActions: boolean): Column<ApprovalRequest>[] => [
    { key: "summary", header: "Request", render: (a) => <div><p className="text-sm font-medium">{a.summary}</p><p className="text-xs text-ink-faint">{a.type.replace(/_/g, " ")} · by {a.requestedBy} · {relativeTime(a.createdAt)}</p></div> },
    { key: "amount", header: "Amount", hideOnMobile: true, render: (a) => a.amountUSD ? <span className="text-sm font-medium">{formatMoney(a.amountUSD, "USD")}{a.threshold ? <span className="text-ink-faint"> / {formatMoney(a.threshold, "USD")} threshold</span> : ""}</span> : <span className="text-xs text-ink-faint">—</span> },
    { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
    ...(showActions ? [{ key: "act", header: "", render: (a: ApprovalRequest) => (
      <div className="flex gap-1.5">
        <Button size="sm" onClick={() => setDecide({ a, approve: true })} disabled={a.requestedBy === admin.adminName} title={a.requestedBy === admin.adminName ? "A separate reviewer must approve" : undefined}><Check className="h-3.5 w-3.5" /></Button>
        <Button size="sm" variant="outline" onClick={() => setDecide({ a, approve: false })}><X className="h-3.5 w-3.5" /></Button>
      </div>
    ) } as Column<ApprovalRequest>] : []),
  ];
  return (
    <div>
      <PageTitle title="Approval Workflows" subtitle="High-value refunds, payouts and sensitive actions need a separate reviewer (Workflow J)." actions={<SimulatedPill />} />
      <RestrictedNote>Separation of duties: the administrator who requests a high-value action cannot approve their own request. Every decision is written to the audit log.</RestrictedNote>
      <div className="mb-3 grid grid-cols-3 gap-3">
        <StatCard label="Pending" value={pending.length} icon={GitPullRequest} tone="warning" />
        <StatCard label="Approved" value={admin.approvals.filter((a) => a.status === "approved").length} icon={Check} tone="sage" />
        <StatCard label="Rejected" value={admin.approvals.filter((a) => a.status === "rejected").length} icon={X} tone="forest" />
      </div>
      <h3 className="mb-2 text-sm font-semibold">Pending</h3>
      <DataTable columns={cols(pending, true)} rows={pending} empty={<Card className="p-8"><EmptyState icon={Check} title="Nothing awaiting approval" /></Card>} />
      {decided.length > 0 && <><h3 className="mb-2 mt-5 text-sm font-semibold">Decided</h3><DataTable columns={cols(decided, false)} rows={decided} /></>}
      {decide && <ConfirmDialog open onClose={() => setDecide(null)} onConfirm={(r) => admin.decideApproval(decide.a.id, decide.approve ? "approved" : "rejected", r)}
        title={decide.approve ? "Approve request" : "Reject request"} confirmLabel={decide.approve ? "Approve" : "Reject"} tone={decide.approve ? "primary" : "danger"}
        reasonPrompt="Decision note (audited)" description={decide.a.summary} />}
    </div>
  );
}

export function DataManagement() {
  const admin = useAdminStore();
  const [reset, setReset] = useState(false);
  const scenarios: { id: string; label: string; desc: string }[] = [
    { id: "normal", label: "Normal operations", desc: "Balanced, healthy marketplace" },
    { id: "payment_failure", label: "Payment failures", desc: "Spike in failed charges & exceptions" },
    { id: "video_issue", label: "Video service issue", desc: "Session connection incidents" },
    { id: "application_backlog", label: "Application backlog", desc: "Many therapist applications queued" },
    { id: "support_backlog", label: "Support backlog", desc: "High open-ticket volume" },
    { id: "payout_failure", label: "Payout failure", desc: "Failed therapist payouts" },
    { id: "credential_expiry", label: "Credential expiration", desc: "Registrations expiring soon" },
    { id: "high_demand", label: "High booking demand", desc: "Surge in bookings" },
    { id: "comm_failure", label: "Communication failure", desc: "Email/SMS delivery failures" },
    { id: "major_incident", label: "Major incident", desc: "Platform-wide operational incident" },
  ];
  return (
    <div>
      <PageTitle title="Data Management" subtitle="Demonstration scenarios and data reset." actions={<SimulatedPill />} />
      <RestrictedNote>All records are fictional. No real personal, health or financial data exists anywhere in this demonstration. The role switcher and these scenarios are development-only tools.</RestrictedNote>
      <Card className="p-5">
        <h3 className="mb-1 flex items-center gap-2 font-heading font-bold"><Beaker className="h-4 w-4 text-forest" /> Demo scenario</h3>
        <p className="mb-3 text-sm text-ink-muted">Current: <Badge tone="lavender">{admin.demoScenario.replace(/_/g, " ")}</Badge></p>
        <div className="grid gap-2 sm:grid-cols-2">
          {scenarios.map((s) => (
            <button key={s.id} onClick={() => admin.setDemoScenario(s.id as any)} className={`rounded-xl border p-3 text-left transition ${admin.demoScenario === s.id ? "border-forest bg-forest/5" : "border-[color:var(--border)] hover:border-forest/40"}`}>
              <p className="text-sm font-medium">{s.label}</p><p className="text-xs text-ink-faint">{s.desc}</p>
            </button>
          ))}
        </div>
      </Card>
      <Card className="mt-4 p-5">
        <h3 className="mb-1 font-heading font-bold">Reset demonstration data</h3>
        <p className="mb-3 text-sm text-ink-muted">Restore all admin operational collections (tasks, approvals, tickets, incidents, etc.) to their seeded state.</p>
        <Button variant="outline" onClick={() => setReset(true)}><RotateCcw className="h-4 w-4" /> Reset admin data</Button>
      </Card>
      {reset && <ConfirmDialog open onClose={() => setReset(false)} onConfirm={() => admin.resetAdmin()} title="Reset admin demo data?" confirmLabel="Reset" tone="danger" description="Operational admin collections return to their seeded values. Client/therapist marketplace data is untouched." />}
    </div>
  );
}
