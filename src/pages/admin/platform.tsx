// ============================================================================
// Stage F — Platform Operations (spec §44–50, Workflows D & I).
// System health, errors, integrations, incidents, automations, jobs, flags,
// maintenance. All simulated — no production monitoring or real services.
// ============================================================================
import { useState } from "react";
import {
  Server, Bug, Plug, Siren, Workflow, Clock, Flag as FlagIcon, Wrench, Check, X,
  AlertTriangle, Play, Pause, Plus, Activity,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, InfoRow, type Column } from "@/components/kit";
import { Button, Badge, Card, Select, Switch, Modal, Field, Input, Textarea, EmptyState, Tabs, StatusIndicator, cn } from "@/components/ui";
import { StatusBadge, PriorityBadge, SimulatedPill, Toolbar, RestrictedNote, RecordTimeline, KeyVal } from "@/components/admin/ui";
import { useAdminStore } from "@/lib/adminStore";
import { relativeTime } from "@/lib/utils";
import type { IntegrationHealth, ErrorGroup, TechnicalIncident, AutomationRule, ScheduledJob, FeatureFlag } from "@/lib/adminTypes";

export function SystemHealth() {
  const admin = useAdminStore();
  const core = admin.integrations.filter((i) => ["app", "core", "infra"].includes(i.category));
  const operational = admin.integrations.filter((i) => i.status === "operational").length;
  return (
    <div>
      <PageTitle title="System Health" subtitle="Service availability and operational health — simulated." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Operational" value={operational} icon={Check} tone="sage" />
        <StatCard label="Degraded" value={admin.integrations.filter((i) => i.status === "degraded").length} icon={AlertTriangle} tone="warning" />
        <StatCard label="Open incidents" value={admin.incidents.filter((i) => i.status !== "resolved").length} icon={Siren} tone="forest" />
        <StatCard label="Error groups" value={admin.errorGroups.filter((e) => e.status !== "resolved").length} icon={Bug} tone="lavender" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {core.map((i) => (
          <Card key={i.id} className="p-4">
            <div className="flex items-center justify-between"><p className="text-sm font-medium">{i.name}</p><StatusBadge status={i.status} /></div>
            {i.responseMs !== undefined && <p className="mt-2 text-xs text-ink-muted">{i.responseMs}ms · {i.errorRatePct}% errors</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Integrations() {
  const admin = useAdminStore();
  const cols: Column<IntegrationHealth>[] = [
    { key: "name", header: "Integration", render: (i) => <div><p className="text-sm font-medium">{i.name}</p><p className="text-xs text-ink-faint">{i.category}</p></div> },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "perf", header: "Performance", hideOnMobile: true, render: (i) => i.responseMs !== undefined ? <span className="text-sm text-ink-muted">{i.responseMs}ms · {i.errorRatePct}%</span> : <span className="text-xs text-ink-faint">—</span> },
  ];
  return (
    <div>
      <PageTitle title="Integration Status" subtitle="Future backend integrations — all simulated in this phase." actions={<SimulatedPill />} />
      <RestrictedNote>Everything marked “not connected” is a clean interface prepared for a future backend (Stripe, Razorpay, video, email, SMS, WhatsApp, AI screening, storage). No real service is wired in this phase.</RestrictedNote>
      <DataTable columns={cols} rows={admin.integrations} empty={<Card className="p-10"><EmptyState icon={Plug} title="No integrations" /></Card>} />
    </div>
  );
}

export function ErrorMonitoring() {
  const admin = useAdminStore();
  const cols: Column<ErrorGroup>[] = [
    { key: "msg", header: "Error", render: (e) => <div><p className="text-sm font-medium">{e.message}</p><p className="text-xs text-ink-faint">{e.category} · {e.screen}</p></div> },
    { key: "count", header: "Count", hideOnMobile: true, render: (e) => <span className="text-sm tabular-nums">{e.count}</span> },
    { key: "sev", header: "Severity", render: (e) => <PriorityBadge priority={e.severity === "critical" ? "critical" : e.severity === "error" ? "high" : "normal"} /> },
    { key: "last", header: "Last seen", hideOnMobile: true, render: (e) => <span className="text-sm text-ink-muted">{relativeTime(e.lastSeen)}</span> },
    { key: "status", header: "Status", render: (e) => <Select value={e.status} onChange={(ev) => admin.setErrorStatus(e.id, ev.target.value as any)} className="h-8 text-xs">{["new", "investigating", "resolved", "ignored"].map((s) => <option key={s} value={s}>{s}</option>)}</Select> },
    { key: "act", header: "", render: (e) => <Button size="sm" variant="outline" onClick={() => admin.createIncident({ title: e.message, area: e.category, relatedErrorIds: [e.id], affectedCount: e.count, severity: e.severity === "critical" ? "sev2" : "sev3" })}>Incident</Button> },
  ];
  return (
    <div>
      <PageTitle title="Error Monitoring" subtitle="Grouped frontend/runtime errors — simulated (Workflow I)." actions={<SimulatedPill />} />
      <DataTable columns={cols} rows={admin.errorGroups} empty={<Card className="p-10"><EmptyState icon={Bug} title="No errors" /></Card>} />
    </div>
  );
}

export function Incidents() {
  const admin = useAdminStore();
  const [open, setOpen] = useState<TechnicalIncident | null>(null);
  const [create, setCreate] = useState(false);
  const [title, setTitle] = useState(""); const [area, setArea] = useState("Payments");
  const [update, setUpdate] = useState("");
  const cols: Column<TechnicalIncident>[] = [
    { key: "id", header: "Incident", render: (i) => <div><p className="text-sm font-medium">{i.title}</p><p className="text-xs text-ink-faint">{i.id} · {i.area}</p></div> },
    { key: "sev", header: "Severity", hideOnMobile: true, render: (i) => <Badge tone={i.severity === "sev1" || i.severity === "sev2" ? "danger" : "warning"}>{i.severity.toUpperCase()}</Badge> },
    { key: "impact", header: "Impact", hideOnMobile: true, render: (i) => <span className="text-sm text-ink-muted">{i.impact}</span> },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
  ];
  return (
    <div>
      <PageTitle title="Incident Management" subtitle="Technical incidents with timelines (Workflows D & I)." actions={<><SimulatedPill /><Button size="sm" onClick={() => setCreate(true)}><Plus className="h-3.5 w-3.5" /> New incident</Button></>} />
      <DataTable columns={cols} rows={admin.incidents} onRowClick={setOpen} empty={<Card className="p-10"><EmptyState icon={Siren} title="No incidents" /></Card>} />

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title} size="md">
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2"><Badge tone={open.severity === "sev1" || open.severity === "sev2" ? "danger" : "warning"}>{open.severity.toUpperCase()}</Badge><StatusBadge status={open.status} /><Badge tone="neutral">{open.area}</Badge></div>
            <KeyVal label="Impact">{open.impact}</KeyVal>
            <KeyVal label="Affected">{open.affectedCount}</KeyVal>
            <KeyVal label="Owner">{open.owner}</KeyVal>
            <div><p className="mb-2 text-sm font-semibold">Timeline</p><RecordTimeline items={open.updates.map((u) => ({ at: u.at, event: `${u.status}: ${u.note}` }))} /></div>
            <div className="flex gap-2">
              <Input value={update} onChange={(e) => setUpdate(e.target.value)} placeholder="Add a status update…" />
              <Button onClick={() => { if (update.trim()) { admin.addIncidentUpdate(open.id, open.status, update.trim()); setUpdate(""); setOpen(admin.incidents.find((i) => i.id === open.id) ?? null); } }}>Post</Button>
            </div>
            {open.status !== "resolved" && <Button variant="outline" className="w-full" onClick={() => { admin.addIncidentUpdate(open.id, "resolved", "Incident resolved."); setOpen(null); }}><Check className="h-4 w-4" /> Mark resolved</Button>}
          </div>
        )}
      </Modal>

      <Modal open={create} onClose={() => setCreate(false)} title="Create incident" size="sm">
        <div className="space-y-3">
          <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short summary" /></Field>
          <Field label="Area"><Select value={area} onChange={(e) => setArea(e.target.value)}>{["Payments", "Booking", "Live sessions", "Onboarding", "Search", "Notifications"].map((a) => <option key={a}>{a}</option>)}</Select></Field>
          <div className="flex justify-end"><Button onClick={() => { if (title.trim()) { admin.createIncident({ title: title.trim(), area }); setTitle(""); setCreate(false); } }}>Create</Button></div>
        </div>
      </Modal>
    </div>
  );
}

export function Automations() {
  const admin = useAdminStore();
  const [tab, setTab] = useState("rules");
  return (
    <div>
      <PageTitle title="Automation Center" subtitle="Operational automation rules and their execution history." actions={<SimulatedPill />} />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "rules", label: "Rules", count: admin.automations.length }, { value: "runs", label: "Run history", count: admin.automationRuns.length }]} />
      {tab === "rules" ? (
        <div className="mt-4 space-y-2">
          {admin.automations.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-medium">{r.name}</p><p className="text-xs text-ink-faint">When: {r.trigger}{r.conditions.length ? ` (${r.conditions.join(", ")})` : ""}</p></div>
                <Switch checked={r.active} onChange={() => admin.toggleAutomation(r.id)} />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">{r.actions.map((a) => <Badge key={a} tone="sage">{a}</Badge>)}</div>
              <p className="mt-2 text-xs text-ink-faint">{r.runCount} runs{r.lastRun ? ` · last ${relativeTime(r.lastRun)}` : ""}</p>
            </Card>
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {admin.automationRuns.map((x) => {
            const rule = admin.automations.find((r) => r.id === x.ruleId);
            return <Card key={x.id} className="p-3"><p className="text-sm font-medium">{rule?.name}</p><p className="text-xs text-ink-faint">{x.triggerReceived} · {relativeTime(x.at)}</p><div className="mt-1.5 flex flex-wrap gap-1.5">{x.actionsExecuted.map((a) => <Badge key={a} tone="success">{a}</Badge>)}{x.actionsSkipped.map((a) => <Badge key={a} tone="neutral">skipped: {a}</Badge>)}</div></Card>;
          })}
        </div>
      )}
    </div>
  );
}

export function ScheduledJobs() {
  const admin = useAdminStore();
  const cols: Column<ScheduledJob>[] = [
    { key: "name", header: "Job", render: (j) => <div><p className="text-sm font-medium">{j.name}</p><p className="text-xs text-ink-faint">{j.schedule}</p></div> },
    { key: "last", header: "Last run", hideOnMobile: true, render: (j) => <span className="text-sm text-ink-muted">{j.lastRun ? relativeTime(j.lastRun) : "—"}</span> },
    { key: "proc", header: "Processed", hideOnMobile: true, render: (j) => <span className="text-sm tabular-nums">{j.processed}{j.errors ? ` · ${j.errors} err` : ""}</span> },
    { key: "status", header: "Status", render: (j) => <StatusIndicator status={j.status} /> },
    { key: "act", header: "", render: (j) => <Button size="sm" variant="outline" onClick={() => admin.runJob(j.id)}><Play className="h-3.5 w-3.5" /> Run</Button> },
  ];
  return (
    <div>
      <PageTitle title="Scheduled Jobs" subtitle="Recurring background jobs — simulated." actions={<SimulatedPill />} />
      <DataTable columns={cols} rows={admin.scheduledJobs} empty={<Card className="p-10"><EmptyState icon={Clock} title="No jobs" /></Card>} />
    </div>
  );
}

export function FeatureFlags() {
  const admin = useAdminStore();
  return (
    <div>
      <PageTitle title="Feature Flags" subtitle="Toggle platform features for the demonstration." actions={<SimulatedPill />} />
      <div className="space-y-2">
        {admin.featureFlags.map((f) => (
          <Card key={f.id} className="flex items-center gap-3 p-4">
            <div className="flex-1"><p className="text-sm font-medium">{f.label}</p><p className="text-xs text-ink-faint">{f.area} · {f.scope} · updated {relativeTime(f.updatedAt)}</p></div>
            <Badge tone={f.enabled ? "success" : "neutral"}>{f.enabled ? "On" : "Off"}</Badge>
            <Switch checked={f.enabled} onChange={() => admin.toggleFlag(f.id)} />
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Maintenance() {
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("We're performing scheduled maintenance and will be back shortly.");
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Maintenance Mode" subtitle="Simulated maintenance toggle and status messaging." actions={<SimulatedPill />} />
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div><p className="font-medium">Maintenance mode</p><p className="text-sm text-ink-muted">When on, visitors see a status banner (simulated — nothing is taken offline).</p></div>
          <Switch checked={on} onChange={setOn} />
        </div>
        {on && <div className="mt-4"><Field label="Status message"><Textarea value={msg} onChange={(e) => setMsg(e.target.value)} /></Field><div className="mt-3 rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm"><Wrench className="mr-2 inline h-4 w-4 text-warning" />{msg}</div></div>}
      </Card>
    </div>
  );
}
