// ============================================================================
// Stage D — Finance suite (spec §22–29, Workflows E, F, J).
// Revenue vs liabilities kept separate; historical transaction currency is
// immutable; refund/payout approvals route through the approvals queue.
// ============================================================================
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign, Receipt, Wallet, AlertTriangle, Gavel, Scale, PieChart as PieIcon,
  FileText, Check, X, ArrowRight, Download, TrendingUp,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, BarChart, Donut, CardSection, InfoRow, type Column } from "@/components/kit";
import { Button, Badge, Card, Select, Tabs, StatusIndicator, EmptyState, ConfirmDialog } from "@/components/ui";
import { StatusBadge, SimulatedPill, Toolbar, ExportMenu, KeyVal, RestrictedNote } from "@/components/admin/ui";
import { useAdminStore } from "@/lib/adminStore";
import { financeSnapshot, businessOverview } from "@/lib/adminData";
import { PLATFORM_COMMISSION_PCT, PUBLISHED_THERAPISTS, PAYMENTS } from "@/lib/mockData";
import { formatMoney, relativeTime } from "@/lib/utils";
import type { PaymentException, Dispute, ReconciliationRecord } from "@/lib/adminTypes";

const usd = (n: number) => `$${n.toLocaleString()}`;

export function FinancialOverview() {
  const fin = useMemo(() => financeSnapshot(PLATFORM_COMMISSION_PCT), []);
  const periods = [
    { label: "Aug", value: 44200 }, { label: "Sep", value: 48900 }, { label: "Oct", value: 51200 },
    { label: "Nov", value: 49800 }, { label: "Dec", value: 53100 },
  ];
  return (
    <div>
      <PageTitle title="Financial Overview" subtitle="Revenue, collected funds, liabilities and payouts — tracked separately." actions={<><SimulatedPill /><ExportMenu /></>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Gross booking value" value={usd(fin.gross)} icon={DollarSign} hint="GMV — not revenue" />
        <StatCard label="Collected" value={usd(fin.collected)} icon={Receipt} tone="sage" hint="Successful charges" />
        <StatCard label="Platform commission" value={usd(fin.commission)} icon={Wallet} tone="lavender" hint={`${PLATFORM_COMMISSION_PCT}%`} />
        <StatCard label="Net platform revenue" value={usd(fin.net)} icon={TrendingUp} hint="After fees & refunds" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <CardSection title="Monthly GMV" className="lg:col-span-2"><BarChart data={periods} formatValue={(n) => `$${(n / 1000).toFixed(0)}k`} /></CardSection>
        <CardSection title="Where the money goes">
          <Donut segments={[
            { label: "Therapist earnings", value: fin.therapistEarnings, color: "#215B50" },
            { label: "Platform commission", value: fin.commission, color: "#9BB8AE" },
            { label: "Processor fees", value: fin.processorFees, color: "#C9B8E8" },
            { label: "Refunds", value: fin.refunds, color: "#E8A598" },
          ]} />
        </CardSection>
      </div>
      <Card className="mt-4 p-5">
        <h3 className="mb-2 font-heading font-bold">Balances & liabilities</h3>
        <div className="grid gap-x-8 sm:grid-cols-2">
          <InfoRow label="Therapist payable balance">{usd(fin.therapistEarnings)}</InfoRow>
          <InfoRow label="Outstanding payouts">{usd(fin.outstandingPayouts)}</InfoRow>
          <InfoRow label="Pending settlements">{usd(fin.pendingSettlements)}</InfoRow>
          <InfoRow label="Failed payments (value)">{usd(fin.failed)}</InfoRow>
        </div>
        <p className="mt-2 text-xs text-ink-faint">Client payments are not platform revenue. Therapist earnings are a liability until paid out. Payout currency is independent of client payment currency.</p>
      </Card>
      <div className="mt-4 flex flex-wrap gap-2">
        {[["Transactions", "/admin/payments"], ["Payment exceptions", "/admin/payment-exceptions"], ["Refunds", "/admin/refunds"], ["Disputes", "/admin/disputes"], ["Earnings", "/admin/earnings"], ["Payouts", "/admin/payouts"], ["Reconciliation", "/admin/reconciliation"], ["Reports", "/admin/financial-reports"]].map(([l, to]) => (
          <Link key={to} to={to}><Button size="sm" variant="outline">{l} <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
        ))}
      </div>
    </div>
  );
}

export function PaymentExceptions() {
  const admin = useAdminStore();
  const [resolve, setResolve] = useState<PaymentException | null>(null);
  const cols: Column<PaymentException>[] = [
    { key: "type", header: "Type", render: (e) => <Badge tone="warning">{e.type.replace(/_/g, " ")}</Badge> },
    { key: "detail", header: "Detail", render: (e) => <div><p className="text-sm">{e.detail}</p><p className="text-xs text-ink-faint">{e.paymentId} · {relativeTime(e.createdAt)}</p></div> },
    { key: "amount", header: "Amount", hideOnMobile: true, render: (e) => <span className="text-sm font-medium">{formatMoney(e.amountUSD ?? 0, e.currency ?? "USD")}</span> },
    { key: "status", header: "Status", render: (e) => <StatusBadge status={e.status} /> },
    { key: "act", header: "", render: (e) => e.status !== "resolved" ? <Button size="sm" onClick={() => setResolve(e)}>Reconcile</Button> : <Check className="h-4 w-4 text-success" /> },
  ];
  return (
    <div>
      <PageTitle title="Payment Exceptions" subtitle="Payments without bookings, duplicates, stuck or mismatched charges (Workflow E)." actions={<SimulatedPill />} />
      <RestrictedNote>Resolving an exception prevents duplicate appointments and duplicate refunds — a booking is confirmed OR a refund is issued, never both.</RestrictedNote>
      <DataTable columns={cols} rows={admin.paymentExceptions} empty={<Card className="p-10"><EmptyState icon={AlertTriangle} title="No exceptions" /></Card>} />
      {resolve && (
        <ConfirmDialog open onClose={() => setResolve(null)} onConfirm={(r) => admin.resolveException(resolve.id)}
          title="Reconcile payment exception" confirmLabel="Resolve" reasonPrompt="Resolution (confirm booking or issue refund)"
          description={`${resolve.detail} — ${formatMoney(resolve.amountUSD ?? 0, resolve.currency ?? "USD")}. This is a controlled, audited reconciliation.`} />
      )}
    </div>
  );
}

export function Disputes() {
  const admin = useAdminStore();
  const cols: Column<Dispute>[] = [
    { key: "id", header: "Dispute", render: (d) => <div><p className="font-mono text-xs">{d.id}</p><Badge tone="neutral">{d.provider}</Badge></div> },
    { key: "client", header: "Client", hideOnMobile: true, render: (d) => <span className="text-sm">{d.clientName}</span> },
    { key: "amount", header: "Amount", render: (d) => <span className="text-sm font-medium">{formatMoney(d.amountUSD, d.currency)}</span> },
    { key: "reason", header: "Reason", hideOnMobile: true, render: (d) => <span className="text-sm text-ink-muted">{d.reason}</span> },
    { key: "due", header: "Respond by", hideOnMobile: true, render: (d) => <span className="text-sm">{relativeTime(d.responseBy)}</span> },
    { key: "status", header: "Status", render: (d) => <Select value={d.status} onChange={(e) => admin.setDisputeStatus(d.id, e.target.value as any)} className="h-8 text-xs">{["evidence_required", "under_review", "won", "lost"].map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</Select> },
  ];
  return (
    <div>
      <PageTitle title="Disputes & Chargebacks" subtitle="Simulated provider disputes and evidence deadlines." actions={<SimulatedPill />} />
      <DataTable columns={cols} rows={admin.disputes} empty={<Card className="p-10"><EmptyState icon={Gavel} title="No disputes" /></Card>} />
    </div>
  );
}

export function Earnings() {
  const [q, setQ] = useState("");
  const commission = PLATFORM_COMMISSION_PCT / 100;
  const rows = useMemo(() => PUBLISHED_THERAPISTS.map((t) => {
    const avgFee = t.pricing[0]?.individualFeeUSD ?? 70;
    const gross = t.completedSessions * avgFee;
    const net = Math.round(gross * (1 - commission));
    return { id: t.id, name: t.displayName, sessions: t.completedSessions, gross, commission: gross - net, net, currency: t.currency };
  }).filter((r) => r.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.net - a.net).slice(0, 60), [q, commission]);
  const totalNet = rows.reduce((s, r) => s + r.net, 0);
  const cols: Column<(typeof rows)[number]>[] = [
    { key: "name", header: "Therapist", render: (r) => <span className="text-sm font-medium">{r.name}</span> },
    { key: "sessions", header: "Sessions", hideOnMobile: true, render: (r) => <span className="text-sm tabular-nums">{r.sessions}</span> },
    { key: "gross", header: "Gross", hideOnMobile: true, render: (r) => <span className="text-sm">{usd(r.gross)}</span> },
    { key: "commission", header: `Commission (${PLATFORM_COMMISSION_PCT}%)`, hideOnMobile: true, render: (r) => <span className="text-sm text-ink-muted">{usd(r.commission)}</span> },
    { key: "net", header: "Net payable", render: (r) => <span className="text-sm font-semibold text-forest">{usd(r.net)}</span> },
  ];
  return (
    <div>
      <PageTitle title="Therapist Earnings" subtitle="Net payable after platform commission. Payout currency is independent of client currency." actions={<><SimulatedPill /><ExportMenu /></>} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Therapists earning" value={rows.length} icon={Wallet} tone="forest" />
        <StatCard label="Total net payable" value={usd(totalNet)} icon={DollarSign} tone="warning" />
        <StatCard label="Commission rate" value={`${PLATFORM_COMMISSION_PCT}%`} icon={PieIcon} tone="lavender" />
      </div>
      <Toolbar><div className="relative"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search therapist…" className="w-56 rounded-lg border border-[color:var(--border)] bg-transparent px-3 py-2 text-sm" /></div></Toolbar>
      <DataTable columns={cols} rows={rows} empty={<Card className="p-10"><EmptyState icon={Wallet} title="No earnings" /></Card>} />
    </div>
  );
}

export function Invoices() {
  const cols: Column<(typeof PAYMENTS)[number]>[] = [
    { key: "id", header: "Invoice", render: (p) => <span className="font-mono text-xs">INV-{p.id.slice(-6).toUpperCase()}</span> },
    { key: "client", header: "Client", hideOnMobile: true, render: (p) => <span className="text-sm">{p.clientId}</span> },
    { key: "amount", header: "Amount", render: (p) => <span className="text-sm font-medium">{formatMoney(p.totalUSD, p.currency)}</span> },
    { key: "cur", header: "Currency", hideOnMobile: true, render: (p) => <Badge tone="neutral">{p.currency}</Badge> },
    { key: "status", header: "Status", render: (p) => <StatusIndicator status={p.status} /> },
    { key: "act", header: "", render: () => <Button size="sm" variant="ghost"><Download className="h-3.5 w-3.5" /></Button> },
  ];
  return (
    <div>
      <PageTitle title="Invoices & Receipts" subtitle="Generated documents. The original transaction currency and amount are preserved." actions={<SimulatedPill />} />
      <RestrictedNote>Changing the admin reporting currency never rewrites a historical receipt — each invoice keeps the currency and amount it was paid in.</RestrictedNote>
      <DataTable columns={cols} rows={PAYMENTS} empty={<Card className="p-10"><EmptyState icon={FileText} title="No invoices" /></Card>} />
    </div>
  );
}

export function Reconciliation() {
  const admin = useAdminStore();
  const [resolve, setResolve] = useState<ReconciliationRecord | null>(null);
  const cols: Column<ReconciliationRecord>[] = [
    { key: "internal", header: "Internal ref", render: (r) => <span className="font-mono text-xs">{r.internalRef}</span> },
    { key: "provider", header: "Provider ref", hideOnMobile: true, render: (r) => <span className="font-mono text-xs">{r.providerRef ?? "—"}</span> },
    { key: "amount", header: "Amount", render: (r) => <span className="text-sm">{formatMoney(r.amountUSD, r.currency)}</span> },
    { key: "state", header: "State", render: (r) => <StatusBadge status={r.state === "matched" ? "matched" : r.state === "resolved" ? "resolved" : "disputed"} label={r.state.replace(/_/g, " ")} /> },
    { key: "act", header: "", render: (r) => r.state !== "matched" && r.state !== "resolved" ? <Button size="sm" onClick={() => setResolve(r)}>Resolve</Button> : null },
  ];
  const unmatched = admin.reconciliation.filter((r) => r.state !== "matched" && r.state !== "resolved").length;
  return (
    <div>
      <PageTitle title="Reconciliation" subtitle="Internal transactions matched against simulated provider records (Workflow E)." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Records" value={admin.reconciliation.length} icon={Scale} />
        <StatCard label="Matched" value={admin.reconciliation.filter((r) => r.state === "matched").length} icon={Check} tone="sage" />
        <StatCard label="Needs action" value={unmatched} icon={AlertTriangle} tone="warning" />
      </div>
      <DataTable columns={cols} rows={admin.reconciliation} empty={<Card className="p-10"><EmptyState icon={Scale} title="Nothing to reconcile" /></Card>} />
      {resolve && <ConfirmDialog open onClose={() => setResolve(null)} onConfirm={(r) => admin.resolveReconciliation(resolve.id, r)} title="Resolve reconciliation" confirmLabel="Resolve" reasonPrompt="Resolution note" description={`${resolve.internalRef} — ${resolve.state.replace(/_/g, " ")}.`} />}
    </div>
  );
}

export function FinancialReports() {
  const fin = financeSnapshot(PLATFORM_COMMISSION_PCT);
  const biz = businessOverview();
  const [period, setPeriod] = useState("this_month");
  return (
    <div>
      <PageTitle title="Financial Reports" subtitle="Exportable summaries grouped by period (IST). Role-restricted export." actions={<><SimulatedPill /><ExportMenu label="Export report" /></>} />
      <Toolbar><Select value={period} onChange={(e) => setPeriod(e.target.value)} className="h-9 w-40 text-sm"><option value="this_month">This month</option><option value="last_month">Last month</option><option value="quarter">This quarter</option><option value="ytd">Year to date</option></Select></Toolbar>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5"><h3 className="mb-2 font-heading font-bold">Revenue report</h3>
          <InfoRow label="Gross booking value">{usd(fin.gross)}</InfoRow>
          <InfoRow label="Collected">{usd(fin.collected)}</InfoRow>
          <InfoRow label="Platform commission">{usd(fin.commission)}</InfoRow>
          <InfoRow label="Processor fees">{usd(fin.processorFees)}</InfoRow>
          <InfoRow label="Refunds">{usd(fin.refunds)}</InfoRow>
          <InfoRow label="Net platform revenue">{usd(fin.net)}</InfoRow>
        </Card>
        <Card className="p-5"><h3 className="mb-2 font-heading font-bold">Volume report</h3>
          <InfoRow label="Total bookings">{biz.totalBookings.toLocaleString()}</InfoRow>
          <InfoRow label="Completed sessions">{biz.completedSessions.toLocaleString()}</InfoRow>
          <InfoRow label="Repeat bookings">{biz.repeatBookings.toLocaleString()}</InfoRow>
          <InfoRow label="Therapist payable">{usd(fin.therapistEarnings)}</InfoRow>
          <InfoRow label="Outstanding payouts">{usd(fin.outstandingPayouts)}</InfoRow>
        </Card>
      </div>
      <p className="mt-3 text-xs text-ink-faint">Reports group by the platform reporting timezone (IST). Historical transaction amounts and currencies are never altered by the current reporting-currency selection.</p>
    </div>
  );
}
