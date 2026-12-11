// ============================================================================
// Stage F — Marketplace, Growth, Content, Safety & Privacy, Appointment ops.
// All data from taxonomy, shared stores and useAdminStore. Simulated.
// ============================================================================
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Tags, Globe, Percent, Megaphone, Share2, Activity, BookOpen, Search as SearchIcon,
  ShieldAlert, Lock, RefreshCw, CalendarDays, XCircle, UserX, AlertTriangle, Clock,
  TrendingUp, Plus, FileEdit,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, BarChart, LineChart, CardSection, InfoRow, type Column } from "@/components/kit";
import { Button, Badge, Card, Select, Switch, Tabs, EmptyState, StatusIndicator, Input, ConfirmDialog, cn } from "@/components/ui";
import { StatusBadge, PriorityBadge, SimulatedPill, Toolbar, RestrictedNote, RecordTimeline, SlaPill, KeyVal } from "@/components/admin/ui";
import { useStore } from "@/lib/store";
import { useAdminStore } from "@/lib/adminStore";
import { CREDENTIAL_RENEWALS } from "@/lib/adminData";
import { CONCERNS, APPROACHES, LANGUAGES, COUNTRIES, CLIENT_POPULATIONS } from "@/lib/taxonomy";
import { getTherapist } from "@/lib/mockData";
import { relativeTime, formatDateInZone } from "@/lib/utils";
import type { SafetyCase, PrivacyRequest } from "@/lib/adminTypes";

// ---- Marketplace -----------------------------------------------------------
export function Services() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const toggle = (id: string, def = true) => setEnabled((e) => ({ ...e, [id]: !(e[id] ?? def) }));
  return (
    <div>
      <PageTitle title="Therapy Services & Specialties" subtitle="Configure the service catalogue, specialties and session formats." actions={<SimulatedPill />} />
      <div className="grid gap-4 lg:grid-cols-2">
        <CardSection title="Session formats">
          {[{ d: 30, f: "Short check-in" }, { d: 45, f: "Standard individual" }, { d: 60, f: "Extended individual" }, { d: 90, f: "Couples / family" }].map((s) => (
            <div key={s.d} className="flex items-center justify-between border-b border-[color:var(--border)] py-2.5 last:border-0"><div><p className="text-sm font-medium">{s.d} minutes</p><p className="text-xs text-ink-faint">{s.f}</p></div><Switch checked={enabled[`fmt${s.d}`] ?? true} onChange={() => toggle(`fmt${s.d}`)} /></div>
          ))}
        </CardSection>
        <CardSection title={`Specialties (${CONCERNS.length})`}>
          <div className="flex flex-wrap gap-1.5">{CONCERNS.map((c) => <Badge key={c.id} tone="sage">{c.label}</Badge>)}</div>
          <p className="mt-3 text-sm font-medium">Therapeutic approaches</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">{APPROACHES.map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}</div>
        </CardSection>
      </div>
      <CardSection title="Client populations" className="mt-4"><div className="flex flex-wrap gap-1.5">{CLIENT_POPULATIONS.map((p: any) => <Badge key={typeof p === "string" ? p : p.id ?? p.label} tone="lavender">{typeof p === "string" ? p : p.label ?? p.id}</Badge>)}</div></CardSection>
    </div>
  );
}

export function Countries() {
  return (
    <div>
      <PageTitle title="Countries & Eligibility" subtitle="Supported countries, currencies, timezones and eligibility." actions={<SimulatedPill />} />
      <DataTable rows={COUNTRIES.map((c) => ({ ...c, id: c.code }))} empty={<Card className="p-10"><EmptyState icon={Globe} title="No countries" /></Card>} columns={[
        { key: "country", header: "Country", render: (c) => <span className="text-sm font-medium">{c.flag} {c.name}</span> },
        { key: "dial", header: "Dial", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{c.dialCode}</span> },
        { key: "cur", header: "Currency", render: (c) => <Badge tone="neutral">{c.currency}</Badge> },
        { key: "tz", header: "Default TZ", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{c.timezone}</span> },
        { key: "elig", header: "Eligibility", render: () => <Badge tone="success">Eligible</Badge> },
      ]} />
      <p className="mt-3 text-xs text-ink-faint">A client's country, currency, language and timezone are independent — any combination is supported.</p>
    </div>
  );
}

export function Promotions() {
  const [promos, setPromos] = useState([
    { code: "WELCOME10", desc: "10% off first session", pct: 10, uses: 184, cap: 1000, active: true },
    { code: "RETURN15", desc: "15% off for returning clients", pct: 15, uses: 62, cap: 500, active: true },
    { code: "FAMILY20", desc: "20% off couples package", pct: 20, uses: 9, cap: 200, active: false },
  ]);
  return (
    <div>
      <PageTitle title="Promotions" subtitle="Coupons and promotional offers." actions={<SimulatedPill />} />
      <div className="space-y-2">
        {promos.map((p, i) => (
          <Card key={p.code} className="flex flex-wrap items-center gap-3 p-4">
            <Badge tone="forest">{p.code}</Badge>
            <div className="min-w-0 flex-1"><p className="text-sm font-medium">{p.desc}</p><p className="text-xs text-ink-faint">{p.pct}% · {p.uses}/{p.cap} used</p></div>
            <Switch checked={p.active} onChange={() => setPromos((ps) => ps.map((x, j) => j === i ? { ...x, active: !x.active } : x))} />
          </Card>
        ))}
      </div>
    </div>
  );
}

// ---- Growth ----------------------------------------------------------------
export function Campaigns() {
  const months = [{ label: "Aug", value: 820 }, { label: "Sep", value: 910 }, { label: "Oct", value: 1040 }, { label: "Nov", value: 980 }, { label: "Dec", value: 1180 }];
  return (
    <div>
      <PageTitle title="Campaigns & Funnels" subtitle="Marketing campaigns and conversion funnel analytics — simulated." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Active campaigns" value="4" icon={Megaphone} tone="forest" />
        <StatCard label="Visitors (30d)" value="18.2k" icon={TrendingUp} tone="sage" />
        <StatCard label="Signups (30d)" value="1,180" icon={Activity} tone="lavender" />
        <StatCard label="Conversion" value="6.5%" icon={Percent} tone="warning" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <CardSection title="New signups / month"><BarChart data={months} /></CardSection>
        <CardSection title="Conversion funnel">
          {[["Visited", 18200], ["Searched therapists", 9400], ["Viewed profile", 5200], ["Started booking", 2100], ["Completed booking", 1180]].map(([l, v], i, arr) => (
            <div key={l as string} className="py-2"><div className="flex justify-between text-sm"><span>{l}</span><span className="font-medium">{(v as number).toLocaleString()}</span></div><div className="mt-1 h-2 rounded-full bg-sage-100 dark:bg-white/10"><div className="h-2 rounded-full bg-forest" style={{ width: `${(v as number) / 18200 * 100}%` }} /></div></div>
          ))}
        </CardSection>
      </div>
    </div>
  );
}

export function Referrals() {
  return (
    <div>
      <PageTitle title="Referrals" subtitle="Referral program configuration and tracking — simulated." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Referral codes" value="326" icon={Share2} tone="forest" />
        <StatCard label="Converted" value="112" icon={Activity} tone="sage" />
        <StatCard label="Rewards issued" value="$1,680" icon={Percent} tone="lavender" />
      </div>
      <Card className="p-5"><InfoRow label="Reward per successful referral">$15 credit (both parties)</InfoRow><InfoRow label="Qualifying event">First completed session</InfoRow><InfoRow label="Expiry">90 days</InfoRow><InfoRow label="Status">Active</InfoRow></Card>
    </div>
  );
}

export function Retention() {
  const cohorts = [{ label: "M1", value: 100 }, { label: "M2", value: 68 }, { label: "M3", value: 54 }, { label: "M4", value: 47 }, { label: "M5", value: 43 }, { label: "M6", value: 40 }];
  return (
    <div>
      <PageTitle title="Retention Analytics" subtitle="Repeat-booking and retention cohorts — simulated." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Repeat-booking rate" value="44%" icon={RefreshCw} tone="forest" />
        <StatCard label="6-month retention" value="40%" icon={Activity} tone="sage" />
        <StatCard label="Avg sessions / client" value="3.3" icon={TrendingUp} tone="lavender" />
      </div>
      <CardSection title="Retention by month (cohort %)"><LineChart data={cohorts} formatValue={(n) => `${n}%`} /></CardSection>
    </div>
  );
}

// ---- Content ---------------------------------------------------------------
export function Faqs() {
  const admin = useAdminStore();
  const faqs = admin.contentRecords.filter((c) => c.type === "faq" || c.type === "announcement");
  return (
    <div>
      <PageTitle title="FAQs & Announcements" subtitle="Manage help content and site announcements." actions={<SimulatedPill />} />
      <DataTable rows={faqs} empty={<Card className="p-10"><EmptyState icon={BookOpen} title="No content" /></Card>} columns={[
        { key: "title", header: "Title", render: (c) => <div><p className="text-sm font-medium">{c.title}</p><p className="text-xs text-ink-faint">{c.type} · {c.slug}</p></div> },
        { key: "state", header: "State", render: (c) => <StatusBadge status={c.state} /> },
        { key: "updated", header: "Updated", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{relativeTime(c.updatedAt)}</span> },
        { key: "act", header: "", render: (c) => <Select value={c.state} onChange={(e) => admin.setContentState(c.id, e.target.value as any)} className="h-8 text-xs">{["draft", "review", "scheduled", "published", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}</Select> },
      ]} />
    </div>
  );
}

export function Seo() {
  const pages = [
    { path: "/", title: "India Therapist — Culturally-aware mental health care", desc: "Therapy that understands where you come from." },
    { path: "/therapists", title: "Find a therapist", desc: "Browse credential-reviewed Indian therapists." },
    { path: "/services", title: "Therapy services", desc: "Individual, couples and more." },
  ];
  return (
    <div>
      <PageTitle title="SEO Configuration" subtitle="Per-page metadata for public pages. Existing SEO routes are preserved." actions={<SimulatedPill />} />
      <div className="space-y-2">
        {pages.map((p) => (
          <Card key={p.path} className="p-4"><p className="font-mono text-xs text-ink-faint">{p.path}</p><Input className="mt-1.5" defaultValue={p.title} /><Input className="mt-1.5" defaultValue={p.desc} /></Card>
        ))}
      </div>
    </div>
  );
}

export function KnowledgeBase() {
  const articles = [
    { cat: "Booking", title: "How booking and timezones work", uses: 420 },
    { cat: "Payments", title: "Refund eligibility & windows", uses: 310 },
    { cat: "Verification", title: "Credential review steps", uses: 180 },
    { cat: "Technical", title: "Troubleshooting video sessions", uses: 240 },
  ];
  return (
    <div>
      <PageTitle title="Knowledge Base" subtitle="Internal help articles and canned replies for agents." actions={<SimulatedPill />} />
      <div className="space-y-2">{articles.map((a) => <Card key={a.title} className="flex items-center gap-3 p-4"><Badge tone="neutral">{a.cat}</Badge><p className="flex-1 text-sm font-medium">{a.title}</p><span className="text-xs text-ink-faint">{a.uses} uses</span></Card>)}</div>
    </div>
  );
}

// ---- Safety & privacy ------------------------------------------------------
export function Safety() {
  const admin = useAdminStore();
  const [open, setOpen] = useState<SafetyCase | null>(null);
  return (
    <div>
      <PageTitle title="Trust & Safety" subtitle="Restricted clinical-governance and safeguarding cases." actions={<SimulatedPill />} />
      <RestrictedNote>Restricted to the Clinical Governance & Safety Reviewer and Super Admin roles. Every action is audited. Admins can never watch or listen to therapy sessions.</RestrictedNote>
      <div className="space-y-2">
        {admin.safetyCases.map((c) => (
          <Card key={c.id} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-danger" /><Badge tone="danger">{c.category.replace(/_/g, " ")}</Badge><PriorityBadge priority={c.severity} /></div>
              <StatusBadge status={c.status} />
            </div>
            <p className="mt-2 text-sm">{c.summary}</p>
            <p className="mt-1 text-xs text-ink-faint">{c.id} · {relativeTime(c.createdAt)} · {c.assignedTo ?? "unassigned"} · Restricted</p>
            <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => setOpen(c)}>Open case</Button></div>
          </Card>
        ))}
      </div>
      {open && (
        <ConfirmDialog open onClose={() => setOpen(null)} onConfirm={(r) => admin.updateSafetyCase(open.id, { status: "decision_pending" })}
          title={`${open.id} — record decision`} confirmLabel="Record decision" reasonPrompt="Decision & rationale (audited)"
          description={<div className="text-left"><p className="mb-2">{open.summary}</p><RecordTimeline items={open.timeline.map((t) => ({ at: t.at, event: t.event, by: t.by }))} /></div>} />
      )}
    </div>
  );
}

export function PrivacyRequests() {
  const admin = useAdminStore();
  const cols: Column<PrivacyRequest>[] = [
    { key: "id", header: "Request", render: (p) => <div><p className="text-sm font-medium">{p.type.replace(/_/g, " ")}</p><p className="text-xs text-ink-faint">{p.id} · {p.requesterName} ({p.requesterType})</p></div> },
    { key: "due", header: "Due", hideOnMobile: true, render: (p) => <SlaPill dueAt={p.dueAt} /> },
    { key: "assigned", header: "Assigned", hideOnMobile: true, render: (p) => p.assignedTo ? <Badge tone="neutral">{p.assignedTo}</Badge> : <span className="text-xs text-ink-faint">—</span> },
    { key: "status", header: "Status", render: (p) => <Select value={p.status} onChange={(e) => admin.updatePrivacyRequest(p.id, e.target.value as any)} className="h-8 text-xs">{["received", "identity_pending", "under_review", "completed", "rejected"].map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</Select> },
  ];
  return (
    <div>
      <PageTitle title="Privacy Requests" subtitle="Data access, deletion and consent-withdrawal with deadlines (spec §51)." actions={<SimulatedPill />} />
      <RestrictedNote>Deletion and access requests gate on identity verification. Exports respect role permissions and never include clinical content.</RestrictedNote>
      <DataTable columns={cols} rows={admin.privacyRequests} empty={<Card className="p-10"><EmptyState icon={Lock} title="No privacy requests" /></Card>} />
    </div>
  );
}

export function CredentialRenewals() {
  return (
    <div>
      <PageTitle title="Credential Renewals" subtitle="Professional registrations approaching expiry (Workflow H)." actions={<SimulatedPill />} />
      <DataTable rows={CREDENTIAL_RENEWALS.map((r) => ({ ...r, id: r.therapistId }))} empty={<Card className="p-10"><EmptyState icon={RefreshCw} title="No renewals due" /></Card>} columns={[
        { key: "name", header: "Therapist", render: (r) => <Link to={`/admin/therapists/${r.therapistId}`} className="text-sm font-medium hover:text-forest">{r.name}</Link> },
        { key: "auth", header: "Authority", hideOnMobile: true, render: (r) => <span className="text-sm text-ink-muted">{r.authority}</span> },
        { key: "reg", header: "Reg. no.", hideOnMobile: true, render: (r) => <span className="font-mono text-xs">{r.regNumber}</span> },
        { key: "exp", header: "Expires in", render: (r) => <Badge tone={r.expiresInDays <= 14 ? "danger" : r.expiresInDays <= 30 ? "warning" : "neutral"}>{r.expiresInDays} days</Badge> },
        { key: "act", header: "", render: () => <Button size="sm" variant="outline">Send reminder</Button> },
      ]} />
    </div>
  );
}

// ---- Appointment operations ------------------------------------------------
export function AppointmentCalendar() {
  const { appointments, timezone } = useStore();
  const admin = useAdminStore();
  const tz = admin.adminTimezone || timezone;
  const byDate = useMemo(() => {
    const m: Record<string, typeof appointments> = {};
    appointments.forEach((a) => { const d = formatDateInZone(a.startISO, tz); (m[d] ??= []).push(a); });
    return Object.entries(m).sort((a, b) => +new Date(a[0]) - +new Date(b[0])).slice(0, 10);
  }, [appointments, tz]);
  return (
    <div>
      <PageTitle title="Appointment Calendar" subtitle={`Platform-wide calendar, grouped by your display timezone (${tz}).`} actions={<SimulatedPill />} />
      <div className="space-y-3">
        {byDate.length === 0 ? <Card className="p-10"><EmptyState icon={CalendarDays} title="No appointments" /></Card> : byDate.map(([date, appts]) => (
          <Card key={date} className="p-4"><p className="mb-2 text-sm font-semibold">{date}</p><div className="space-y-1.5">{appts.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-lg border border-[color:var(--border)] p-2.5"><div><p className="text-sm">{getTherapist(a.therapistId)?.displayName ?? "Therapist"}</p><p className="text-xs text-ink-faint capitalize">{a.sessionType} · {a.durationMinutes}m</p></div><StatusIndicator status={a.status} /></div>
          ))}</div></Card>
        ))}
      </div>
    </div>
  );
}

function ApptList({ title, subtitle, filter, icon }: { title: string; subtitle: string; filter: (s: string) => boolean; icon: any }) {
  const { appointments } = useStore();
  const admin = useAdminStore();
  const rows = appointments.filter((a) => filter(a.status));
  return (
    <div>
      <PageTitle title={title} subtitle={subtitle} actions={<SimulatedPill />} />
      <DataTable rows={rows} empty={<Card className="p-10"><EmptyState icon={icon} title="Nothing here" /></Card>} columns={[
        { key: "when", header: "When", render: (a) => <span className="text-sm">{formatDateInZone(a.startISO, admin.adminTimezone)}</span> },
        { key: "therapist", header: "Therapist", hideOnMobile: true, render: (a) => <span className="text-sm">{getTherapist(a.therapistId)?.displayName ?? "—"}</span> },
        { key: "client", header: "Client", hideOnMobile: true, render: (a) => <span className="text-sm">{a.clientId}</span> },
        { key: "status", header: "Status", render: (a) => <StatusIndicator status={a.status} /> },
      ]} />
    </div>
  );
}

export function Rescheduling() { return <ApptList title="Rescheduling Requests" subtitle="Reschedules release the old slot and reserve the new one, timezone-safe." filter={(s) => s === "rescheduled"} icon={RefreshCw} />; }
export function Cancellations() { return <ApptList title="Cancellation Requests" subtitle="Cancellations and refund eligibility." filter={(s) => s === "cancelled"} icon={XCircle} />; }
export function NoShows() { return <ApptList title="No-Shows" subtitle="Client and therapist no-shows." filter={(s) => s === "no_show_client" || s === "no_show_therapist"} icon={UserX} />; }

export function SessionIncidents() {
  const admin = useAdminStore();
  const rows = admin.incidents.filter((i) => i.area.toLowerCase().includes("session") || i.area.toLowerCase().includes("video"));
  return (
    <div>
      <PageTitle title="Session Incidents" subtitle="Operational issues during sessions (connection, no-show, disruption)." actions={<SimulatedPill />} />
      {rows.length === 0 ? <Card className="p-6 text-sm text-ink-muted">No active session incidents. New ones are created from Live Operations or Error Monitoring and appear here and in <Link to="/admin/incidents" className="text-forest hover:underline">Incident Management</Link>.</Card> : (
        <div className="space-y-2">{rows.map((i) => <Card key={i.id} className="p-4"><div className="flex items-center justify-between"><p className="text-sm font-medium">{i.title}</p><StatusBadge status={i.status} /></div><p className="text-xs text-ink-faint">{i.id} · {i.impact}</p></Card>)}</div>
      )}
    </div>
  );
}

export function SupportSla() {
  const tickets = useAdminStore((s) => s.tickets);
  const open = tickets.filter((t) => t.status !== "resolved" && t.status !== "closed");
  const breached = open.filter((t) => t.slaDueAt && new Date(t.slaDueAt).getTime() < Date.now());
  return (
    <div>
      <PageTitle title="Support SLA" subtitle="Response and resolution SLA monitoring across the support queue." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Open tickets" value={open.length} icon={Clock} tone="forest" />
        <StatCard label="SLA breached" value={breached.length} icon={AlertTriangle} tone="warning" />
        <StatCard label="First-response met" value={`${Math.round((1 - breached.length / Math.max(1, open.length)) * 100)}%`} icon={TrendingUp} tone="sage" />
      </div>
      <DataTable rows={open} empty={<Card className="p-10"><EmptyState icon={Clock} title="No open tickets" /></Card>} columns={[
        { key: "subject", header: "Ticket", render: (t) => <Link to="/admin/support" className="text-sm font-medium hover:text-forest">{t.subject}</Link> },
        { key: "queue", header: "Queue", hideOnMobile: true, render: (t) => <Badge tone="neutral">{t.queue}</Badge> },
        { key: "priority", header: "Priority", render: (t) => <PriorityBadge priority={t.priority} /> },
        { key: "sla", header: "SLA", render: (t) => <SlaPill dueAt={t.slaDueAt} /> },
      ]} />
    </div>
  );
}
