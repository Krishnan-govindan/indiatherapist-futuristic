// ============================================================================
// Admin Overview modules: Command Center, Action Center, Live Operations
// (spec §7, §8, Live Sessions). All data from shared stores — no stray mocks.
// ============================================================================
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, UserCircle, ClipboardList, CalendarClock, Activity, DollarSign, Wallet,
  Receipt, AlertTriangle, LifeBuoy, Radio, Clock, Video, Wifi, WifiOff, CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useAdminStore } from "@/lib/adminStore";
import { businessOverview, financeSnapshot, TODAY_OPS } from "@/lib/adminData";
import { PLATFORM_COMMISSION_PCT, getTherapist } from "@/lib/mockData";
import { PageTitle, StatCard, CardSection, DataTable, type Column } from "@/components/kit";
import { AdminMetricCard, PriorityBadge, StatusBadge, SlaPill, SimulatedPill, Toolbar } from "@/components/admin/ui";
import { Badge, Button, Select, Card, cn } from "@/components/ui";

const usd = (n: number) => `$${n.toLocaleString()}`;

export function CommandCenter() {
  const admin = useAdminStore();
  const biz = useMemo(() => businessOverview(), []);
  const fin = useMemo(() => financeSnapshot(PLATFORM_COMMISSION_PCT), []);
  const openTasks = admin.tasks.filter((t) => t.status !== "resolved");

  return (
    <div>
      <PageTitle
        title="Command Center"
        subtitle="Operational overview of the India Therapist marketplace — simulated data."
        actions={<><SimulatedPill>Demo environment</SimulatedPill><Badge tone="neutral">{admin.dateRange.replace(/_/g, " ")}</Badge></>}
      />

      {/* Business overview */}
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-faint">Business overview</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <AdminMetricCard label="Registered clients" value={biz.totalClients.toLocaleString()} sub={`${biz.activeClients} active · +${biz.newClients7d} this week`} icon={UserCircle} to="/admin/clients" />
        <AdminMetricCard label="Therapists" value={biz.publishedTherapists} sub={`${biz.acceptingTherapists} accepting · ${biz.totalTherapists} total records`} icon={Users} to="/admin/therapists" />
        <AdminMetricCard label="Pending applications" value={biz.pendingApplications} sub={`${biz.awaitingVerification} awaiting verification`} icon={ClipboardList} tone="warning" to="/admin/applications" />
        <AdminMetricCard label="Total bookings" value={biz.totalBookings.toLocaleString()} sub={`${biz.completedSessions.toLocaleString()} completed · ${biz.repeatBookings.toLocaleString()} repeat`} icon={CalendarClock} to="/admin/appointments" />
      </div>

      {/* Financial snapshot */}
      <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-ink-faint">Financial snapshot</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Gross booking value" value={usd(fin.gross)} icon={DollarSign} hint="All bookings (GMV)" />
        <StatCard label="Collected payments" value={usd(fin.collected)} icon={Receipt} tone="sage" hint="Successful charges" />
        <StatCard label="Platform commission" value={usd(fin.commission)} icon={Wallet} tone="lavender" hint={`${PLATFORM_COMMISSION_PCT}% net revenue`} />
        <StatCard label="Therapist payable" value={usd(fin.therapistEarnings)} icon={Wallet} tone="warning" hint="Owed to therapists" />
      </div>
      <Card className="mt-3 p-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
          <div className="flex justify-between md:block"><span className="text-ink-muted">Processor fees (est.)</span><p className="font-semibold">{usd(fin.processorFees)}</p></div>
          <div className="flex justify-between md:block"><span className="text-ink-muted">Refunds</span><p className="font-semibold">{usd(fin.refunds)}</p></div>
          <div className="flex justify-between md:block"><span className="text-ink-muted">Net platform revenue</span><p className="font-semibold text-forest">{usd(fin.net)}</p></div>
          <div className="flex justify-between md:block"><span className="text-ink-muted">Outstanding payouts</span><p className="font-semibold">{usd(fin.outstandingPayouts)}</p></div>
        </div>
        <p className="mt-3 text-xs text-ink-faint">Revenue, collected funds, therapist liabilities and payouts are tracked separately. Client payments are not counted as platform revenue.</p>
      </Card>

      {/* Today's operations + action center preview */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <CardSection title="Today's operations" className="lg:col-span-2" action={<Link to="/admin/live-operations" className="text-sm font-medium text-forest hover:underline">Live operations →</Link>}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              ["Scheduled today", TODAY_OPS.scheduledToday, "neutral"],
              ["Next hour", TODAY_OPS.nextHour, "info"],
              ["In progress", TODAY_OPS.inProgress, "info"],
              ["Completed", TODAY_OPS.completedToday, "success"],
              ["Waiting", TODAY_OPS.waitingParticipants, "warning"],
              ["Cancelled", TODAY_OPS.cancelled, "neutral"],
              ["Client no-shows", TODAY_OPS.clientNoShows, "warning"],
              ["Therapist no-shows", TODAY_OPS.therapistNoShows, "danger"],
              ["Connection issues", TODAY_OPS.connectionProblems, "danger"],
              ["Failed payments", TODAY_OPS.failedPayments, "danger"],
              ["Pending refunds", TODAY_OPS.pendingRefunds, "warning"],
              ["Open support", TODAY_OPS.openSupport, "warning"],
            ].map(([label, value, tone]) => (
              <div key={label as string} className="rounded-xl border border-[color:var(--border)] p-3">
                <p className="font-heading text-xl font-bold tabular-nums">{value as number}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{label as string}</p>
              </div>
            ))}
          </div>
        </CardSection>

        <CardSection title="Needs attention" action={<Link to="/admin/action-center" className="text-sm font-medium text-forest hover:underline">All →</Link>}>
          <div className="space-y-2">
            {openTasks.slice(0, 5).map((t) => (
              <Link key={t.id} to="/admin/action-center" className="block rounded-lg border border-[color:var(--border)] p-2.5 hover:border-forest/40">
                <div className="flex items-center justify-between gap-2"><PriorityBadge priority={t.priority} /><SlaPill dueAt={t.dueAt} /></div>
                <p className="mt-1.5 text-sm font-medium leading-snug">{t.title}</p>
              </Link>
            ))}
          </div>
        </CardSection>
      </div>
    </div>
  );
}

// --- Action Center ----------------------------------------------------------
export function ActionCenter() {
  const admin = useAdminStore();
  const [view, setView] = useState<"all" | "mine">("all");
  const [cat, setCat] = useState<string>("all");
  const tasks = admin.tasks.filter((t) => (view === "mine" ? t.assignedTo === admin.adminName : true)).filter((t) => (cat === "all" ? true : t.category === cat));
  const cats = Array.from(new Set(admin.tasks.map((t) => t.category)));

  const cols: Column<(typeof admin.tasks)[number]>[] = [
    { key: "priority", header: "Priority", render: (t) => <PriorityBadge priority={t.priority} /> },
    { key: "title", header: "Item", render: (t) => <div><p className="font-medium">{t.title}</p><p className="text-xs text-ink-faint">{t.category.replace(/_/g, " ")} · created {new Date(t.createdAt).toLocaleDateString()}</p></div> },
    { key: "assigned", header: "Assigned", hideOnMobile: true, render: (t) => t.assignedTo ? <Badge tone="neutral">{t.assignedTo}</Badge> : <span className="text-xs text-ink-faint">Unassigned</span> },
    { key: "sla", header: "SLA", hideOnMobile: true, render: (t) => <SlaPill dueAt={t.dueAt} /> },
    { key: "status", header: "Status", render: (t) => <StatusBadge status={t.status} /> },
    { key: "act", header: "", render: (t) => (
      <div className="flex gap-1.5">
        {t.status !== "resolved" && <>
          {!t.assignedTo && <Button size="sm" variant="outline" onClick={() => admin.assignTask(t.id, admin.adminName)}>Assign me</Button>}
          <Button size="sm" variant="ghost" onClick={() => admin.escalateTask(t.id)}>Escalate</Button>
          <Button size="sm" onClick={() => admin.resolveTask(t.id)}>Resolve</Button>
        </>}
      </div>
    ) },
  ];

  return (
    <div>
      <PageTitle title="Action Center" subtitle="Operational items that need attention, with ownership and SLAs." actions={<SimulatedPill />} />
      <Toolbar right={<Select value={cat} onChange={(e) => setCat(e.target.value)} className="h-9 w-48 text-sm"><option value="all">All categories</option>{cats.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}</Select>}>
        <div className="inline-flex rounded-lg border border-[color:var(--border)] p-0.5">
          {(["all", "mine"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={cn("rounded-md px-3 py-1.5 text-sm font-medium", view === v ? "bg-forest text-white" : "text-ink-muted")}>{v === "all" ? "All team tasks" : "My tasks"}</button>
          ))}
        </div>
      </Toolbar>
      <DataTable columns={cols} rows={tasks} empty={<Card className="p-10 text-center text-ink-muted">No action items in this view. 🎉</Card>} />
    </div>
  );
}

// --- Live Operations / Live Sessions ----------------------------------------
type LiveState = "waiting" | "in_progress" | "connection_issue" | "therapist_missing" | "completed";
const LIVE_LABELS: Record<LiveState, string> = { waiting: "Waiting room", in_progress: "In session", connection_issue: "Connection issue", therapist_missing: "Therapist not joined", completed: "Completed" };
const LIVE_ICON: Record<LiveState, any> = { waiting: Clock, in_progress: Video, connection_issue: WifiOff, therapist_missing: AlertTriangle, completed: CheckCircle2 };

export function LiveOperations() {
  const appts = useStore((s) => s.appointments);
  const admin = useAdminStore();
  // Build a live-session view from upcoming appointments + demo states.
  const upcoming = appts.filter((a) => a.status === "upcoming").slice(0, 8);
  const live = upcoming.map((a, i) => {
    const state: LiveState = (["in_progress", "waiting", "connection_issue", "in_progress", "therapist_missing", "waiting", "completed", "in_progress"] as LiveState[])[i % 8];
    return {
      ...a, state,
      therapistName: getTherapist(a.therapistId)?.displayName ?? "Therapist",
      clientName: `Client ${a.clientId.slice(-4)}`,
      serviceLabel: a.sessionType === "couples" ? "Couples therapy" : "Individual therapy",
    };
  });
  const counts = live.reduce((acc, l) => { acc[l.state] = (acc[l.state] ?? 0) + 1; return acc; }, {} as Record<string, number>);

  return (
    <div>
      <PageTitle title="Live Operations" subtitle="Session monitoring. No real video — simulated operational states (spec §16)." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(["waiting", "in_progress", "connection_issue", "therapist_missing", "completed"] as LiveState[]).map((s) => {
          const Icon = LIVE_ICON[s];
          return (
            <Card key={s} className="p-3">
              <div className="flex items-center gap-2"><Icon className="h-4 w-4 text-forest" /><span className="font-heading text-xl font-bold">{counts[s] ?? 0}</span></div>
              <p className="mt-1 text-xs text-ink-muted">{LIVE_LABELS[s]}</p>
            </Card>
          );
        })}
      </div>
      <div className="space-y-2">
        {live.map((l) => {
          const Icon = LIVE_ICON[l.state];
          return (
            <Card key={l.id} className="flex flex-wrap items-center gap-3 p-3.5">
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", l.state === "connection_issue" || l.state === "therapist_missing" ? "bg-danger/10 text-danger" : l.state === "completed" ? "bg-success/10 text-success" : "bg-sage-100 text-forest dark:bg-white/10")}><Icon className="h-4.5 w-4.5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{l.therapistName} · {l.clientName}</p>
                <p className="text-xs text-ink-faint">{l.serviceLabel} · {new Date(l.startISO).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
              </div>
              <StatusBadge status={l.state === "connection_issue" ? "degraded" : l.state === "therapist_missing" ? "failed" : l.state === "completed" ? "completed" : l.state === "waiting" ? "pending" : "in_progress"} label={LIVE_LABELS[l.state]} />
              <div className="flex gap-1.5">
                {(l.state === "connection_issue" || l.state === "therapist_missing") && (
                  <Button size="sm" variant="outline" onClick={() => admin.createIncident({ title: `Session issue: ${l.therapistName ?? "therapist"}`, area: "Live sessions", severity: "sev3", relatedTicketIds: [] })}>Create incident</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => useStore.getState().pushToast({ title: "Opened session detail (simulated)", variant: "info" })}>View</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function LiveSessions() { return <LiveOperations />; }
