import { Link } from "react-router-dom";
import {
  Users, UserCheck, CalendarCheck, DollarSign, ShieldCheck, Star, LifeBuoy, AlertTriangle,
  TrendingUp, ArrowRight, Activity, Clock, Flag,
} from "lucide-react";
import { PageTitle, StatCard, BarChart, LineChart, Donut, InfoRow, CardSection, DataTable, type Column } from "@/components/kit";
import { Button, Badge, Card, cn } from "@/components/ui";
import {
  ADMIN_METRICS, APPLICATIONS, REVIEWS, SUPPORT_TICKETS, SAFETY_REPORTS, AUDIT_EVENTS,
  THERAPIST_FUNNEL, CLIENT_FUNNEL, ACQUISITION_SOURCES, PLATFORM_COMMISSION_PCT,
} from "@/lib/mockData";
import { formatMoney, relativeTime } from "@/lib/utils";
import type { AcquisitionEvent } from "@/lib/types";

const PALETTE = ["#215B50", "#4C8B7B", "#86B8A8", "#C9E3D8", "#D9CBE7", "#E8A54B"];

const BOOKINGS_TREND = [
  { label: "Jun", value: 1840 }, { label: "Jul", value: 2010 }, { label: "Aug", value: 2230 },
  { label: "Sep", value: 2180 }, { label: "Oct", value: 2560 }, { label: "Nov", value: 2870 },
];

export function Dashboard() {
  const m = ADMIN_METRICS;
  return (
    <div className="space-y-6">
      <PageTitle title="Platform overview" subtitle="India Therapist at a glance (demonstration data)." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered clients" value={m.registeredClients.toLocaleString()} delta={9} icon={Users} tone="forest" />
        <StatCard label="Approved therapists" value={m.approvedTherapists} delta={4} icon={UserCheck} tone="sage" />
        <StatCard label="Completed sessions" value={m.completedSessions.toLocaleString()} delta={11} icon={CalendarCheck} tone="lavender" />
        <StatCard label="Platform revenue" value={formatMoney(m.platformRevenueUSD, "USD", { round: true })} delta={14} icon={DollarSign} tone="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <CardSection title="Monthly bookings"><LineChart data={BOOKINGS_TREND} /></CardSection>
          <CardSection title="Marketplace value split">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <Donut segments={[
                { label: "Therapist earnings", value: m.therapistEarningsUSD, color: PALETTE[0] },
                { label: "Platform revenue", value: m.platformRevenueUSD, color: PALETTE[4] },
                { label: "Refunds", value: m.refundVolumeUSD, color: PALETTE[5] },
              ]} />
              <div className="space-y-2 text-sm">
                <LegendRow color={PALETTE[0]} label="Therapist earnings" value={formatMoney(m.therapistEarningsUSD, "USD", { round: true })} />
                <LegendRow color={PALETTE[4]} label="Platform revenue" value={formatMoney(m.platformRevenueUSD, "USD", { round: true })} />
                <LegendRow color={PALETTE[5]} label="Refund volume" value={formatMoney(m.refundVolumeUSD, "USD", { round: true })} />
                <p className="pt-2 text-xs text-ink-muted">Commission: {PLATFORM_COMMISSION_PCT}%</p>
              </div>
            </div>
          </CardSection>
        </div>
        <div className="space-y-4">
          <CardSection title="Needs attention">
            <div className="space-y-2">
              <QueueRow icon={ShieldCheck} label="Pending verifications" count={m.pendingVerifications} to="/admin/verification" tone="warning" />
              <QueueRow icon={Star} label="Reviews to moderate" count={m.reviewQueue} to="/admin/reviews" tone="forest" />
              <QueueRow icon={LifeBuoy} label="Open support tickets" count={m.supportTickets} to="/admin/support" tone="info" />
              <QueueRow icon={Flag} label="Safety reports" count={SAFETY_REPORTS.length} to="/admin/complaints" tone="danger" />
            </div>
          </CardSection>
          <CardSection title="Recent admin activity" action={<Link to="/admin/audit-logs" className="text-sm text-forest-600">All</Link>}>
            <div className="space-y-3">
              {AUDIT_EVENTS.slice(0, 4).map((e) => (
                <div key={e.id} className="text-sm"><p className="font-medium">{e.action}</p><p className="text-xs text-ink-muted">{e.actor} · {relativeTime(e.at)}</p></div>
              ))}
            </div>
          </CardSection>
        </div>
      </div>
    </div>
  );
}
function LegendRow({ color, label, value }: { color: string; label: string; value: string }) {
  return <div className="flex items-center gap-2"><span className="h-3 w-3 rounded" style={{ background: color }} /><span className="flex-1 text-ink-muted">{label}</span><span className="font-medium">{value}</span></div>;
}
function QueueRow({ icon: Icon, label, count, to, tone }: { icon: any; label: string; count: number; to: string; tone: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-3 hover:border-forest/40">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", tone === "danger" ? "bg-danger-soft text-danger" : tone === "warning" ? "bg-warning-soft text-warning" : tone === "info" ? "bg-info-soft text-info" : "bg-forest/10 text-forest")}><Icon className="h-4 w-4" /></span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <Badge tone="neutral">{count}</Badge>
      <ArrowRight className="h-4 w-4 text-ink-faint" />
    </Link>
  );
}

// --- Analytics (spec §28) ----------------------------------------------------
export function Analytics() {
  const m = ADMIN_METRICS;
  return (
    <div className="space-y-6">
      <PageTitle title="Analytics" subtitle="Marketplace health and trends." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Booking value" value={formatMoney(m.marketplaceBookingValueUSD, "USD", { round: true })} delta={13} icon={DollarSign} tone="forest" />
        <StatCard label="Repeat booking rate" value={`${Math.round(m.repeatBookingRate * 100)}%`} delta={3} icon={TrendingUp} tone="sage" />
        <StatCard label="Active therapists" value={m.activeTherapists} icon={UserCheck} tone="lavender" />
        <StatCard label="Cancellation rate" value={`${Math.round((m.cancelledSessions / m.bookedAppointments) * 100)}%`} icon={Activity} tone="warning" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <CardSection title="Bookings trend"><LineChart data={BOOKINGS_TREND} /></CardSection>
        <CardSection title="Revenue by month"><BarChart data={BOOKINGS_TREND.map((b) => ({ label: b.label, value: Math.round(b.value * 12.8) }))} formatValue={(n) => formatMoney(n, "USD", { round: true })} /></CardSection>
      </div>
      <CardSection title="Supply & demand">
        <div className="grid gap-4 sm:grid-cols-3">
          <InfoRow label="Available hours / week">{m.availableAppointmentHours.toLocaleString()}</InfoRow>
          <InfoRow label="Booked appointments">{m.bookedAppointments.toLocaleString()}</InfoRow>
          <InfoRow label="Utilization">{Math.round((m.bookedAppointments / m.availableAppointmentHours) * 100)}%</InfoRow>
        </div>
      </CardSection>
    </div>
  );
}

// --- Acquisition (spec §29) --------------------------------------------------
function Funnel({ data }: { data: AcquisitionEvent[] }) {
  const max = data[0].count;
  return (
    <div className="space-y-1.5">
      {data.map((d, i) => {
        const pct = (d.count / max) * 100;
        const conv = i === 0 ? 100 : Math.round((d.count / data[i - 1].count) * 100);
        return (
          <div key={d.stage} className="flex items-center gap-3">
            <span className="w-40 shrink-0 text-xs text-ink-muted">{d.stage}</span>
            <div className="h-7 flex-1 overflow-hidden rounded-lg bg-sage-100 dark:bg-white/10">
              <div className="flex h-full items-center rounded-lg bg-forest px-2 text-[11px] font-medium text-white" style={{ width: `${pct}%` }}>{d.count.toLocaleString()}</div>
            </div>
            <span className="w-10 text-right text-xs text-ink-muted">{conv}%</span>
          </div>
        );
      })}
    </div>
  );
}
export function Acquisition() {
  const columns: Column<typeof ACQUISITION_SOURCES[number] & { id: string }>[] = [
    { key: "source", header: "Source", render: (r) => <span className="text-sm font-medium">{r.source}</span> },
    { key: "clients", header: "Clients", render: (r) => <span className="text-sm">{r.clients.toLocaleString()}</span> },
    { key: "therapists", header: "Therapists", render: (r) => <span className="text-sm">{r.therapists}</span> },
    { key: "spend", header: "Spend", hideOnMobile: true, render: (r) => <span className="text-sm">{r.spend ? formatMoney(r.spend, "USD", { round: true }) : "—"}</span> },
    { key: "cac", header: "Blended CAC", hideOnMobile: true, render: (r) => { const total = r.clients + r.therapists; return <span className="text-sm">{r.spend && total ? formatMoney(r.spend / total, "USD") : "—"}</span>; } },
  ];
  return (
    <div className="space-y-6">
      <PageTitle title="Acquisition" subtitle="How clients and therapists find us (synthetic aggregates)." />
      <div className="grid gap-6 lg:grid-cols-2">
        <CardSection title="Client acquisition funnel"><Funnel data={CLIENT_FUNNEL} /></CardSection>
        <CardSection title="Therapist acquisition funnel"><Funnel data={THERAPIST_FUNNEL} /></CardSection>
      </div>
      <CardSection title="Channels">
        <DataTable columns={columns} rows={ACQUISITION_SOURCES.map((s, i) => ({ ...s, id: String(i) }))} />
      </CardSection>
      <p className="text-xs text-ink-muted">All acquisition figures are synthetic aggregates for demonstration — no individual tracking.</p>
    </div>
  );
}
