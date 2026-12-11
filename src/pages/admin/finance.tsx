import { useState } from "react";
import { DollarSign, Receipt, RotateCcw, Wallet, Percent, Tag, Check, Clock, TrendingUp, Save, AlertTriangle } from "lucide-react";
import { PageTitle, StatCard, DataTable, BarChart, InfoRow, CardSection, type Column } from "@/components/kit";
import { Button, Badge, Card, Tabs, StatusIndicator, Input, Field, EmptyState, ConfirmDialog, cn } from "@/components/ui";
import { PAYMENTS, REFUNDS, PAYOUTS, SESSION_PACKAGES, ADMIN_METRICS, PLATFORM_COMMISSION_PCT, getTherapist, CLIENTS } from "@/lib/mockData";
import { formatMoney, formatDateInZone, relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { Payment, Refund, Payout } from "@/lib/types";

const getClient = (id: string) => CLIENTS.find((c) => c.id === id);

export function Payments() {
  const columns: Column<Payment>[] = [
    { key: "id", header: "Payment", render: (p) => <span className="font-mono text-xs">{p.id}</span> },
    { key: "client", header: "Client", hideOnMobile: true, render: (p) => <span className="text-sm">{getClient(p.clientId)?.displayName ?? "—"}</span> },
    { key: "amount", header: "Total", render: (p) => <span className="text-sm font-medium">{formatMoney(p.totalUSD, "USD")}</span> },
    { key: "method", header: "Method", hideOnMobile: true, render: (p) => <span className="text-sm uppercase">{p.method}</span> },
    { key: "date", header: "Date", hideOnMobile: true, render: (p) => <span className="text-sm text-ink-muted">{formatDateInZone(p.createdAt, "Asia/Kolkata")}</span> },
    { key: "status", header: "Status", render: (p) => <StatusIndicator status={p.status} /> },
  ];
  const total = PAYMENTS.reduce((s, p) => s + (p.status === "paid" ? p.totalUSD : 0), 0);
  return (
    <div className="space-y-5">
      <PageTitle title="Payments" subtitle="All transactions on the platform." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected" value={formatMoney(total, "USD", { round: true })} icon={DollarSign} tone="forest" />
        <StatCard label="Transactions" value={PAYMENTS.length} icon={Receipt} tone="sage" />
        <StatCard label="Pending" value={PAYMENTS.filter((p) => p.status === "pending").length} icon={Clock} tone="warning" />
      </div>
      <Card className="p-0"><DataTable columns={columns} rows={PAYMENTS.slice(0, 40)} empty={<EmptyState icon={Receipt} title="No payments" />} /></Card>
    </div>
  );
}

export function Refunds() {
  const { pushToast } = useStore();
  const [confirm, setConfirm] = useState<Refund | null>(null);
  const columns: Column<Refund>[] = [
    { key: "id", header: "Refund", render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: "amount", header: "Amount", render: (r) => <span className="text-sm font-medium">{formatMoney(r.amountUSD, "USD")}</span> },
    { key: "type", header: "Type", hideOnMobile: true, render: (r) => <Badge tone="neutral">{r.type}</Badge> },
    { key: "reason", header: "Reason", hideOnMobile: true, render: (r) => <span className="text-sm text-ink-muted">{r.reason ?? "—"}</span> },
    { key: "status", header: "Status", render: (r) => <StatusIndicator status={r.status} /> },
    { key: "action", header: "", render: (r) => r.status === "requested" ? <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setConfirm(r); }}>Process</Button> : null },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Refunds" subtitle="Review and process refund requests." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Refund volume" value={formatMoney(ADMIN_METRICS.refundVolumeUSD, "USD", { round: true })} icon={RotateCcw} tone="warning" />
        <StatCard label="Requested" value={REFUNDS.filter((r) => r.status === "requested").length} icon={Clock} tone="lavender" />
        <StatCard label="Completed" value={REFUNDS.filter((r) => r.status === "completed").length} icon={Check} tone="sage" />
      </div>
      <Card className="p-0"><DataTable columns={columns} rows={REFUNDS} empty={<EmptyState icon={RotateCcw} title="No refunds" />} /></Card>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={(reason) => { pushToast({ title: "Refund processed", description: reason, variant: "success" }); setConfirm(null); }} title="Process this refund?" description={confirm ? `Refund ${formatMoney(confirm.amountUSD, "USD")} to the client. This is recorded in the audit log.` : ""} reasonPrompt="Note (optional)" confirmLabel="Process refund" />
    </div>
  );
}

export function Payouts() {
  const { pushToast } = useStore();
  const columns: Column<Payout>[] = [
    { key: "therapist", header: "Therapist", render: (p) => <span className="text-sm font-medium">{getTherapist(p.therapistId)?.displayName ?? p.therapistId}</span> },
    { key: "period", header: "Period", hideOnMobile: true, render: (p) => <span className="text-sm">{p.periodLabel}</span> },
    { key: "amount", header: "Amount", render: (p) => <span className="text-sm font-medium">{formatMoney(p.amountUSD, "USD")}</span> },
    { key: "scheduled", header: "Scheduled", hideOnMobile: true, render: (p) => <span className="text-sm text-ink-muted">{formatDateInZone(p.scheduledFor, "Asia/Kolkata")}</span> },
    { key: "status", header: "Status", render: (p) => <StatusIndicator status={p.status} /> },
    { key: "action", header: "", render: (p) => p.status === "available" ? <Button size="sm" onClick={() => pushToast({ title: "Payout released", variant: "success" })}>Release</Button> : p.status === "on_hold" ? <Button size="sm" variant="outline" onClick={() => pushToast({ title: "Hold reviewed", variant: "info" })}>Review</Button> : null },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Payouts" subtitle="Therapist earnings disbursements." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Due this cycle" value={formatMoney(PAYOUTS.filter((p) => p.status === "available").reduce((s, p) => s + p.amountUSD, 0), "USD", { round: true })} icon={Wallet} tone="forest" />
        <StatCard label="On hold" value={PAYOUTS.filter((p) => p.status === "on_hold").length} icon={AlertTriangle} tone="warning" />
        <StatCard label="Paid" value={PAYOUTS.filter((p) => p.status === "paid").length} icon={Check} tone="sage" />
      </div>
      <Card className="p-0"><DataTable columns={columns} rows={PAYOUTS} empty={<EmptyState icon={Wallet} title="No payouts" />} /></Card>
    </div>
  );
}

export function Commissions() {
  const { pushToast } = useStore();
  const [pct, setPct] = useState(PLATFORM_COMMISSION_PCT);
  const gross = ADMIN_METRICS.marketplaceBookingValueUSD;
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Commissions" subtitle="Platform revenue model (configurable)." />
      <Card className="p-5">
        <h3 className="font-heading font-bold">Platform commission</h3>
        <p className="mt-1 text-sm text-ink-muted">The percentage the platform retains from each session.</p>
        <div className="mt-4 flex items-center gap-4">
          <input type="range" min={0} max={40} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="flex-1 accent-[#215B50]" />
          <span className="w-16 text-right font-heading text-2xl font-bold text-forest-700 dark:text-sage-100">{pct}%</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <InfoRow label="Est. platform revenue">{formatMoney(gross * (pct / 100), "USD", { round: true })}</InfoRow>
          <InfoRow label="Est. therapist earnings">{formatMoney(gross * (1 - pct / 100), "USD", { round: true })}</InfoRow>
        </div>
        <Button className="mt-4" onClick={() => pushToast({ title: `Commission set to ${pct}%`, description: "Change recorded in audit log.", variant: "success" })}><Save className="h-4 w-4" /> Save commission</Button>
      </Card>
      <Card className="p-5">
        <h3 className="mb-2 font-heading font-bold">Tiered overrides</h3>
        <p className="text-sm text-ink-muted">Optionally reduce commission for high-volume therapists.</p>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between rounded-lg border border-[color:var(--border)] p-3"><span>100+ sessions</span><Badge tone="forest">18%</Badge></div>
          <div className="flex items-center justify-between rounded-lg border border-[color:var(--border)] p-3"><span>250+ sessions</span><Badge tone="forest">15%</Badge></div>
        </div>
      </Card>
    </div>
  );
}

export function Pricing() {
  const { pushToast } = useStore();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Pricing" subtitle="Fee guidelines and packages." />
      <Card className="p-5">
        <h3 className="mb-3 font-heading font-bold">Fee guardrails (USD)</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Minimum session fee"><Input type="number" defaultValue={20} /></Field>
          <Field label="Maximum session fee"><Input type="number" defaultValue={150} /></Field>
        </div>
        <p className="mt-2 text-xs text-ink-muted">Therapists set their own prices within these bounds.</p>
      </Card>
      <Card className="p-5">
        <h3 className="mb-3 font-heading font-bold">Standard packages</h3>
        <div className="space-y-2">
          {SESSION_PACKAGES.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-[color:var(--border)] p-3">
              <div><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-ink-muted">{p.sessions} sessions · valid {p.validityDays} days</p></div>
              <span className="font-heading font-bold">{formatMoney(p.priceUSD, "USD", { round: true })}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="flex justify-end"><Button onClick={() => pushToast({ title: "Pricing rules saved", variant: "success" })}><Save className="h-4 w-4" /> Save</Button></div>
    </div>
  );
}
