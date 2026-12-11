import { useState } from "react";
import {
  DollarSign, TrendingUp, Wallet, Download, Clock, Building2, Smartphone, Info,
  Bell, CalendarClock, Star, Receipt, ShieldCheck, Settings as SettingsIcon, Moon, Sun,
  LifeBuoy, ChevronRight, CheckCheck,
} from "lucide-react";
import { PageTitle, StatCard, BarChart, InfoRow, CardSection, DataTable, type Column } from "@/components/kit";
import { Button, Badge, Card, Tabs, StatusIndicator, Field, Input, Select, Switch, EmptyState, SegmentedControl, cn } from "@/components/ui";
import { useStore } from "@/lib/store";
import { useAdminStore } from "@/lib/adminStore";
import { MyTickets } from "@/pages/client/misc";
import { DEMO_THERAPIST, PAYOUTS, PLATFORM_COMMISSION_PCT } from "@/lib/mockData";
import { formatMoney, formatDateInZone, relativeTime } from "@/lib/utils";
import type { Payout } from "@/lib/types";

const me = DEMO_THERAPIST;
const EARNINGS_SERIES = [
  { label: "Jul", value: 1820 }, { label: "Aug", value: 2140 }, { label: "Sep", value: 1960 },
  { label: "Oct", value: 2480 }, { label: "Nov", value: 2710 }, { label: "Dec", value: 2310 },
];

export function Earnings() {
  const { currency } = useStore();
  const gross = EARNINGS_SERIES.reduce((s, m) => s + m.value, 0);
  const commission = gross * (PLATFORM_COMMISSION_PCT / 100);
  const net = gross - commission;
  return (
    <div className="space-y-6">
      <PageTitle title="Earnings" subtitle="Your income on India Therapist." actions={<Button variant="outline"><Download className="h-4 w-4" /> Export CSV</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available balance" value={formatMoney(820, currency, { round: true })} icon={Wallet} tone="forest" />
        <StatCard label="Pending clearance" value={formatMoney(340, currency, { round: true })} icon={Clock} tone="sage" />
        <StatCard label="Net (6 mo)" value={formatMoney(net, currency, { round: true })} delta={8} icon={TrendingUp} tone="lavender" />
        <StatCard label="Lifetime sessions" value={me.completedSessions} icon={DollarSign} tone="warning" />
      </div>
      <CardSection title="Monthly earnings (net)">
        <BarChart data={EARNINGS_SERIES.map((m) => ({ ...m, value: Math.round(m.value * (1 - PLATFORM_COMMISSION_PCT / 100)) }))} formatValue={(n) => formatMoney(n, currency, { round: true })} />
      </CardSection>
      <div className="grid gap-6 lg:grid-cols-2">
        <CardSection title="Earnings breakdown (6 months)">
          <div className="space-y-1">
            <InfoRow label="Gross earnings">{formatMoney(gross, currency)}</InfoRow>
            <InfoRow label={`Platform commission (${PLATFORM_COMMISSION_PCT}%)`}>−{formatMoney(commission, currency)}</InfoRow>
            <div className="mt-2 flex items-center justify-between border-t border-[color:var(--border)] pt-2"><span className="font-semibold">Net payout</span><span className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">{formatMoney(net, currency)}</span></div>
          </div>
        </CardSection>
        <Card className="flex items-start gap-3 p-5">
          <Info className="mt-0.5 h-5 w-5 text-forest" />
          <div className="text-sm text-ink-muted"><p className="font-medium text-ink dark:text-sage-50">Tax information</p>You're responsible for your own tax reporting. Download statements anytime. Figures shown are a demonstration.</div>
        </Card>
      </div>
    </div>
  );
}

export function Payouts() {
  const { currency, pushToast } = useStore();
  const [tab, setTab] = useState("history");
  const columns: Column<Payout>[] = [
    { key: "period", header: "Period", render: (p) => <span className="text-sm font-medium">{p.periodLabel}</span> },
    { key: "amount", header: "Amount", render: (p) => <span className="text-sm">{formatMoney(p.amountUSD, currency)}</span> },
    { key: "date", header: "Scheduled", hideOnMobile: true, render: (p) => <span className="text-sm text-ink-muted">{formatDateInZone(p.scheduledFor, me.timezone)}</span> },
    { key: "status", header: "Status", render: (p) => <StatusIndicator status={p.status} /> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Payouts" subtitle="How and when you get paid." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Next payout" value={formatMoney(820, currency, { round: true })} hint="Dec 31, 2026" icon={Wallet} tone="forest" />
        <StatCard label="On hold" value={formatMoney(0, currency, { round: true })} icon={Clock} tone="warning" />
        <StatCard label="Paid this year" value={formatMoney(11200, currency, { round: true })} icon={DollarSign} tone="sage" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "history", label: "Payout history" }, { value: "method", label: "Payout method" }]} />
      {tab === "history" ? (
        <Card className="p-0"><DataTable columns={columns} rows={PAYOUTS} empty={<EmptyState icon={Receipt} title="No payouts yet" />} /></Card>
      ) : (
        <div className="space-y-3">
          <Card className="flex items-center gap-3 p-4"><Building2 className="h-6 w-6 text-forest" /><div className="flex-1"><p className="text-sm font-medium">Bank account ••••4821</p><p className="text-xs text-ink-muted">HDFC Bank · Default</p></div><Badge tone="success">Default</Badge></Card>
          <Card className="flex items-center gap-3 p-4"><Smartphone className="h-6 w-6 text-ink-muted" /><div className="flex-1"><p className="text-sm font-medium">UPI · therapist@okaxis</p><p className="text-xs text-ink-muted">Instant payouts</p></div></Card>
          <Button variant="outline" onClick={() => pushToast({ title: "Add payout method (simulated)", variant: "info" })}>+ Add payout method</Button>
          <p className="text-center text-xs text-ink-faint">Payout details are simulated for this prototype.</p>
        </div>
      )}
    </div>
  );
}

const THERAPIST_NOTIFS = [
  { id: "1", icon: CalendarClock, title: "New booking", body: "Ananya S. booked a 60-min session for tomorrow.", when: new Date(Date.now() - 3600_000).toISOString(), read: false },
  { id: "2", icon: Star, title: "New review", body: "You received a 5-star review.", when: new Date(Date.now() - 86400_000).toISOString(), read: false },
  { id: "3", icon: Wallet, title: "Payout scheduled", body: "Your payout of $820 is scheduled for Dec 31.", when: new Date(Date.now() - 2 * 86400_000).toISOString(), read: true },
  { id: "4", icon: ShieldCheck, title: "Verification complete", body: "Your credentials are verified.", when: new Date(Date.now() - 5 * 86400_000).toISOString(), read: true },
];
export function Notifications() {
  // Merge live therapist-audience notifications (e.g. new bookings) from the shared
  // store so cross-role events surface here too (spec §17, §19).
  const storeNotifs = useStore((s) => s.notifications.filter((n) => n.audience === "therapist"));
  const [read, setRead] = useState<Record<string, boolean>>({});
  const items = [
    ...storeNotifs.map((n) => ({ id: n.id, icon: Bell, title: n.title, body: n.body ?? "", when: n.createdAt, read: read[n.id] ?? n.read })),
    ...THERAPIST_NOTIFS.map((n) => ({ ...n, read: read[n.id] ?? n.read })),
  ];
  const setItems = (updater: typeof items) => setRead(Object.fromEntries(updater.map((i) => [i.id, i.read])));
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between"><PageTitle title="Notifications" /><Button size="sm" variant="ghost" onClick={() => setItems(items.map((i) => ({ ...i, read: true })))}><CheckCheck className="h-4 w-4" /> Mark all read</Button></div>
      <div className="space-y-2">
        {items.map((n) => (
          <button key={n.id} onClick={() => setItems(items.map((i) => (i.id === n.id ? { ...i, read: true } : i)))} className={cn("flex w-full items-start gap-3 rounded-xl border p-3.5 text-left", n.read ? "border-[color:var(--border)]" : "border-forest/30 bg-sage-50 dark:bg-forest/10")}>
            <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", n.read ? "bg-sage-100 text-ink-muted dark:bg-white/10" : "bg-forest/10 text-forest")}><n.icon className="h-4 w-4" /></span>
            <div className="flex-1"><p className="text-sm font-medium">{n.title}</p><p className="text-sm text-ink-muted">{n.body}</p><p className="mt-0.5 text-xs text-ink-faint">{relativeTime(n.when)}</p></div>
            {!n.read && <span className="mt-1 h-2 w-2 rounded-full bg-forest" />}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Settings() {
  const { theme, toggleTheme, pushToast } = useStore();
  const [tab, setTab] = useState("account");
  const [notif, setNotif] = useState({ bookings: true, cancellations: true, reviews: true, payouts: true, marketing: false });
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Settings" />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "account", label: "Account" }, { value: "notifications", label: "Notifications" }, { value: "calendar", label: "Calendar" }, { value: "security", label: "Security" }]} />
      {tab === "account" && (
        <div className="space-y-4">
          <Card className="p-5"><div className="grid gap-4 sm:grid-cols-2"><Field label="Display name"><Input defaultValue={me.displayName} /></Field><Field label="Email"><Input defaultValue="therapist@demo.indiatherapist.com" disabled /></Field></div><Field label="Theme" className="mt-4"><Button variant="outline" className="w-full sm:w-auto" onClick={toggleTheme}>{theme === "dark" ? <><Sun className="h-4 w-4" /> Light mode</> : <><Moon className="h-4 w-4" /> Dark mode</>}</Button></Field></Card>
          <Button onClick={() => pushToast({ title: "Saved", variant: "success" })}>Save changes</Button>
        </div>
      )}
      {tab === "notifications" && (
        <Card className="divide-y divide-[color:var(--border)] p-0">
          {[{ k: "bookings", l: "New bookings" }, { k: "cancellations", l: "Cancellations" }, { k: "reviews", l: "New reviews" }, { k: "payouts", l: "Payout updates" }, { k: "marketing", l: "Platform news & tips" }].map((r) => (
            <div key={r.k} className="flex items-center justify-between p-4"><p className="text-sm font-medium">{r.l}</p><Switch checked={(notif as any)[r.k]} onChange={(v) => setNotif({ ...notif, [r.k]: v })} /></div>
          ))}
        </Card>
      )}
      {tab === "calendar" && (
        <div className="space-y-3">
          <Card className="flex items-center justify-between p-4"><div><p className="text-sm font-medium">Google Calendar</p><p className="text-xs text-ink-muted">Sync bookings to your calendar</p></div><Button size="sm" variant="outline" onClick={() => pushToast({ title: "Calendar sync (simulated)", variant: "info" })}>Connect</Button></Card>
          <Card className="flex items-center justify-between p-4"><div><p className="text-sm font-medium">iCal feed</p><p className="text-xs text-ink-muted">Subscribe from any calendar app</p></div><Button size="sm" variant="ghost">Copy link</Button></Card>
        </div>
      )}
      {tab === "security" && (
        <div className="space-y-3">
          <Card className="p-5"><h3 className="mb-3 font-heading font-bold">Change password</h3><div className="space-y-3"><Field label="Current password"><Input type="password" placeholder="••••••••" /></Field><Field label="New password"><Input type="password" placeholder="••••••••" /></Field><Button size="sm">Update</Button></div></Card>
          <Card className="flex items-center justify-between p-4"><div><p className="text-sm font-medium">Two-factor authentication</p><p className="text-xs text-ink-muted">Protect your account</p></div><Switch checked onChange={() => {}} /></Card>
        </div>
      )}
    </div>
  );
}

const PRO_FAQS = [
  { q: "How do payouts work?", a: "Earnings clear after each completed session and are paid out on your schedule to your chosen method, minus the platform commission." },
  { q: "How do I keep my verified badge?", a: "Keep your professional registration current. We'll remind you before it expires." },
  { q: "Can I set my own prices?", a: "Yes. Set fees per session length under Services & Pricing. You can also offer packages and a free intro call." },
  { q: "What if a client doesn't show up?", a: "No-shows are recorded and handled per the cancellation policy; you're still compensated according to the policy." },
];
export function SupportPage() {
  const [open, setOpen] = useState<number | null>(0);
  const { pushToast } = useStore();
  const createTicket = useAdminStore((s) => s.createTicket);
  const [topic, setTopic] = useState("Payouts");
  const [message, setMessage] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = createTicket({
      requester: "therapist", requesterId: me.id, requesterName: me.displayName,
      subject: topic, category: topic,
      queue: topic === "Payouts" ? "finance" : topic === "Verification" ? "verification" : topic === "Technical" ? "technical" : "therapist",
      messages: [{ id: `m_${Date.now()}`, author: me.displayName, authorRole: "therapist", text: message, at: new Date().toISOString() }],
    });
    setMessage(""); setTopic("Payouts");
    pushToast({ title: `Request ${t.id} submitted — we'll reply here`, variant: "success" });
  };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Help & support" subtitle="Resources for your practice." />
      <Card className="flex items-center gap-3 p-4"><LifeBuoy className="h-6 w-6 text-forest" /><div className="flex-1"><p className="font-medium">Therapist success team</p><p className="text-sm text-ink-muted">Typically replies within a business day.</p></div><Button size="sm">Contact</Button></Card>
      <div>
        <h3 className="mb-3 font-heading font-bold">FAQ</h3>
        <div className="space-y-2">
          {PRO_FAQS.map((f, i) => (
            <Card key={i} className="p-0">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between p-4 text-left text-sm font-medium"><span>{f.q}</span><ChevronRight className={cn("h-4 w-4 transition-transform", open === i && "rotate-90")} /></button>
              {open === i && <p className="px-4 pb-4 text-sm text-ink-muted">{f.a}</p>}
            </Card>
          ))}
        </div>
      </div>
      <Card className="p-5">
        <h3 className="font-heading font-bold">Submit a request</h3>
        <form onSubmit={submit} className="mt-3 space-y-3">
          <Field label="Topic"><Select value={topic} onChange={(e) => setTopic(e.target.value)}><option>Payouts</option><option>Verification</option><option>Profile</option><option>Technical</option><option>Other</option></Select></Field>
          <Field label="Message"><textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-xl border border-[color:var(--border)] bg-transparent p-3 text-sm" placeholder="How can we help?" required /></Field>
          <Button type="submit">Submit</Button>
        </form>
        <p className="mt-2 text-xs text-ink-muted">Routed to the right admin queue — payout requests go to finance. Replies appear here (simulated).</p>
      </Card>
      <MyTickets requester="therapist" requesterId={me.id} />
    </div>
  );
}
