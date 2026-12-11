import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Send, Paperclip, ShieldCheck, Bell, CreditCard, Download, Search,
  CheckCheck, Settings as SettingsIcon, Globe, Trash2, FileDown, Moon, Sun,
  MessageSquare, CalendarClock, Receipt, ChevronRight,
} from "lucide-react";
import { Button, Badge, Card, Avatar, Field, Input, Textarea, Select, Switch, Tabs, EmptyState, StatusIndicator, ConfirmDialog, Divider, cn } from "@/components/ui";
import { CrisisBanner } from "@/components/common";
import { TimezoneSelect } from "@/components/region";
import { useStore } from "@/lib/store";
import { useAdminStore } from "@/lib/adminStore";
import { getTherapist } from "@/lib/mockData";
import { LANGUAGES, COUNTRIES, CURRENCIES } from "@/lib/taxonomy";
import { formatMoney, formatDateInZone, relativeTime } from "@/lib/utils";

// --- Messages (spec §19) -----------------------------------------------------
export function Messages() {
  const { conversations, sendMessage, client } = useStore();
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const active = conversations.find((c) => c.id === activeId);
  const t = active?.therapistId ? getTherapist(active.therapistId) : null;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-4 font-heading text-2xl font-bold">Messages</h1>
      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-[color:var(--border)] p-3"><div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-ink-faint" /><input placeholder="Search" className="w-full rounded-lg border border-[color:var(--border)] bg-transparent py-2 pl-8 pr-2 text-sm" /></div></div>
          <div className="scroll-area max-h-[60vh] overflow-y-auto">
            {conversations.length === 0 ? <p className="p-4 text-sm text-ink-muted">No conversations yet.</p> : conversations.map((c) => {
              const ct = c.therapistId ? getTherapist(c.therapistId) : undefined;
              const last = c.messages[c.messages.length - 1];
              return (
                <button key={c.id} onClick={() => setActiveId(c.id)} className={cn("flex w-full items-center gap-3 border-b border-[color:var(--border)] p-3 text-left", activeId === c.id && "bg-sage-50 dark:bg-white/5")}>
                  <Avatar src={ct?.photoUrl} name={ct?.displayName ?? ""} size={40} />
                  <div className="min-w-0 flex-1"><div className="flex items-center justify-between"><p className="truncate text-sm font-medium">{ct?.displayName}</p>{c.unread > 0 && <span className="h-2 w-2 rounded-full bg-forest" />}</div><p className="truncate text-xs text-ink-muted">{last?.text}</p></div>
                </button>
              );
            })}
          </div>
        </Card>

        {active && t ? (
          <Card className="flex max-h-[70vh] flex-col overflow-hidden p-0">
            <div className="flex items-center gap-3 border-b border-[color:var(--border)] p-3">
              <Avatar src={t.photoUrl} name={t.displayName} size={40} />
              <div className="flex-1"><p className="text-sm font-semibold">{t.displayName}</p><p className="text-xs text-ink-muted">{t.title}</p></div>
              <Link to={`/therapists/${t.slug}`}><Button size="sm" variant="outline">Profile</Button></Link>
            </div>
            <div className="scroll-area flex-1 space-y-3 overflow-y-auto p-4">
              <div className="rounded-xl bg-sage-50 p-2.5 text-center text-xs text-ink-muted dark:bg-white/5"><ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> Messages are private. For emergencies, use urgent help — this isn't monitored 24/7.</div>
              {active.messages.map((m) => (
                <div key={m.id} className={cn("max-w-[75%]", m.senderRole === "client" ? "ml-auto" : "")}>
                  <div className={cn("rounded-2xl px-3.5 py-2 text-sm", m.senderRole === "client" ? "bg-forest text-white" : "bg-sage-100 text-ink dark:bg-white/10 dark:text-sage-50")}>{m.text}</div>
                  <p className={cn("mt-1 text-[11px] text-ink-faint", m.senderRole === "client" && "text-right")}>{relativeTime(m.sentAt)}</p>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { sendMessage(active.id, draft); setDraft(""); } }} className="flex items-center gap-2 border-t border-[color:var(--border)] p-3">
              <button type="button" className="text-ink-faint hover:text-ink"><Paperclip className="h-5 w-5" /></button>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message…" className="flex-1 rounded-xl border border-[color:var(--border)] bg-transparent px-3 py-2 text-sm" />
              <Button size="icon" type="submit"><Send className="h-4 w-4" /></Button>
            </form>
          </Card>
        ) : (
          <Card className="flex items-center justify-center p-10"><EmptyState icon={MessageSquare} title="Select a conversation" description="Your messages with therapists appear here." /></Card>
        )}
      </div>
    </div>
  );
}

// --- Notifications (spec §30) ------------------------------------------------
const NOTIF_ICON: Record<string, any> = { appointment_confirmation: CalendarClock, appointment_reminder: Bell, reschedule: CalendarClock, cancellation: CalendarClock, payment: Receipt, refund: Receipt, message: MessageSquare, platform: SettingsIcon, verification: CheckCheck };
const NOTIF_ROUTE: Record<string, string> = { appointment_confirmation: "/client/sessions", appointment_reminder: "/client/sessions", reschedule: "/client/sessions", cancellation: "/client/sessions", payment: "/client/payments", refund: "/client/payments", message: "/client/messages", verification: "/client/notifications", platform: "/client/notifications" };
export function Notifications() {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const [tab, setTab] = useState("all");
  // A client sees only their own / platform-wide notifications (spec §20)
  const hiddenFromClient = new Set(["therapist", "support_admin", "verification_admin", "finance_admin", "super_admin"]);
  const mine = notifications.filter((n) => !hiddenFromClient.has(n.audience));
  const filtered = tab === "all" ? mine : mine.filter((n) => !n.read);
  const open = (id: string, category: string) => { markNotificationRead(id); const to = NOTIF_ROUTE[category]; if (to) navigate(to); };
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Notifications</h1>
        <Button size="sm" variant="ghost" onClick={markAllNotificationsRead}><CheckCheck className="h-4 w-4" /> Mark all read</Button>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "all", label: "All" }, { value: "unread", label: "Unread", count: mine.filter((n) => !n.read).length }]} />
      <div className="mt-4 space-y-2">
        {filtered.length === 0 ? <EmptyState icon={Bell} title="You're all caught up" description="No notifications to show." /> : filtered.map((n) => {
          const Icon = NOTIF_ICON[n.category] ?? Bell;
          return (
            <button key={n.id} onClick={() => open(n.id, n.category)} className={cn("flex w-full items-start gap-3 rounded-xl border p-3.5 text-left", n.read ? "border-[color:var(--border)]" : "border-forest/30 bg-sage-50 dark:bg-forest/10")}>
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", n.read ? "bg-sage-100 text-ink-muted dark:bg-white/10" : "bg-forest/10 text-forest")}><Icon className="h-4 w-4" /></span>
              <div className="flex-1"><p className="text-sm font-medium">{n.title}</p>{n.body && <p className="text-sm text-ink-muted">{n.body}</p>}<p className="mt-0.5 text-xs text-ink-faint">{relativeTime(n.createdAt)}</p></div>
              {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-forest" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// --- Payments (spec §13) -----------------------------------------------------
export function Payments() {
  const { payments, refunds, client, timezone } = useStore();
  const [tab, setTab] = useState("history");
  const myPayments = payments.filter((p) => p.clientId === client.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const paymentCurrency = (paymentId: string) => payments.find((p) => p.id === paymentId)?.currency;
  const myRefunds = refunds.filter((r) => myPayments.some((p) => p.id === r.paymentId));
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 font-heading text-2xl font-bold">Payments & billing</h1>
      <p className="mb-5 text-ink-muted">Your receipts, refunds and payment methods. Each receipt keeps its original currency.</p>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "history", label: "History" }, { value: "refunds", label: "Refunds" }, { value: "methods", label: "Payment methods" }]} />

      {tab === "history" && (
        <div className="mt-4 space-y-2">
          {myPayments.length === 0 ? <EmptyState icon={Receipt} title="No payments yet" description="Your session receipts will appear here." /> : myPayments.slice(0, 12).map((p) => (
            <Card key={p.id} className="flex items-center gap-3 p-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage-100 text-forest dark:bg-white/10"><Receipt className="h-4 w-4" /></span>
              <div className="flex-1"><p className="text-sm font-medium">Session payment</p><p className="text-xs text-ink-muted">{formatDateInZone(p.createdAt, timezone)} · {p.method.toUpperCase()}</p></div>
              <div className="text-right"><p className="font-semibold">{formatMoney(p.totalUSD, p.currency)}</p><StatusIndicator status={p.status} /></div>
              <Button size="icon" variant="ghost"><Download className="h-4 w-4" /></Button>
            </Card>
          ))}
        </div>
      )}
      {tab === "refunds" && (
        <div className="mt-4 space-y-2">
          {myRefunds.length === 0 ? <EmptyState icon={Receipt} title="No refunds" description="Refunds you receive will appear here." /> : myRefunds.map((r) => (
            <Card key={r.id} className="flex items-center gap-3 p-3.5">
              <div className="flex-1"><p className="text-sm font-medium">Refund · {r.reason}</p><p className="text-xs text-ink-muted">{formatDateInZone(r.createdAt, timezone)}</p></div>
              <div className="text-right"><p className="font-semibold text-success">+{formatMoney(r.amountUSD, paymentCurrency(r.paymentId) ?? "USD")}</p><StatusIndicator status={r.status} /></div>
            </Card>
          ))}
        </div>
      )}
      {tab === "methods" && (
        <div className="mt-4 space-y-3">
          <Card className="flex items-center gap-3 p-4"><CreditCard className="h-6 w-6 text-forest" /><div className="flex-1"><p className="text-sm font-medium">Visa ending 4242</p><p className="text-xs text-ink-muted">Expires 08/27 · Default</p></div><Badge tone="success">Default</Badge></Card>
          <Card className="flex items-center gap-3 p-4"><CreditCard className="h-6 w-6 text-ink-muted" /><div className="flex-1"><p className="text-sm font-medium">UPI · ananya@okhdfc</p><p className="text-xs text-ink-muted">For payments in India</p></div></Card>
          <Button variant="outline" className="w-full">+ Add payment method</Button>
          <p className="text-center text-xs text-ink-faint">Payment methods are simulated for this prototype.</p>
        </div>
      )}
    </div>
  );
}

// --- Support (spec §30) ------------------------------------------------------
const FAQS = [
  { q: "How do I book a session?", a: "Browse or get matched, open a therapist's profile, choose a time in your timezone, and check out. You'll get a confirmation and reminders." },
  { q: "What if I need to cancel?", a: "You can cancel or reschedule for free up to 24 hours before your session from My Sessions." },
  { q: "Are sessions confidential?", a: "Yes. Sessions are private and not recorded by default. Please read our Privacy Policy for details." },
  { q: "How are therapists verified?", a: "We review credentials, registration, and identity before a therapist can be listed. Verified therapists carry a badge." },
  { q: "What languages are available?", a: "Therapists offer sessions in 10+ Indian languages plus English. Filter by language when you browse." },
];
export function Support() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { pushToast, client } = useStore();
  const createTicket = useAdminStore((s) => s.createTicket);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Booking");
  const [message, setMessage] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = createTicket({
      requester: "client", requesterId: client.id, requesterName: client.displayName,
      subject: subject || "Support request", category,
      messages: [{ id: `m_${Date.now()}`, author: client.displayName, authorRole: "client", text: message, at: new Date().toISOString() }],
    });
    setSubject(""); setMessage(""); setCategory("Booking");
    pushToast({ title: `Ticket ${t.id} submitted — our team will respond here`, variant: "success" });
  };
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 font-heading text-2xl font-bold">Help & support</h1>
      <p className="mb-5 text-ink-muted">Find answers or reach our team.</p>
      <CrisisBanner />
      <div className="mt-5">
        <h2 className="mb-3 font-heading text-lg font-bold">Frequently asked</h2>
        <div className="space-y-2">
          {FAQS.map((f, i) => (
            <Card key={i} className="overflow-hidden p-0">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between p-4 text-left text-sm font-medium"><span>{f.q}</span><ChevronRight className={cn("h-4 w-4 transition-transform", openFaq === i && "rotate-90")} /></button>
              {openFaq === i && <div className="px-4 pb-4 text-sm text-ink-muted">{f.a}</div>}
            </Card>
          ))}
        </div>
      </div>
      <Card className="mt-6 p-5">
        <h2 className="font-heading text-lg font-bold">Contact support</h2>
        <form onSubmit={submit} className="mt-3 space-y-3">
          <Field label="Subject"><Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="How can we help?" required /></Field>
          <Field label="Category"><Select value={category} onChange={(e) => setCategory(e.target.value)}><option>Booking</option><option>Payments</option><option>Technical</option><option>Account</option><option>Other</option></Select></Field>
          <Field label="Message"><Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your issue…" required /></Field>
          <Button type="submit">Submit ticket</Button>
        </form>
        <p className="mt-2 text-xs text-ink-muted">Your request goes straight to our support team's inbox — replies appear right here (simulated).</p>
      </Card>
      <MyTickets requester="client" requesterId={client.id} />
    </div>
  );
}

// Shared cross-portal ticket list (client & therapist portals, spec §17–20).
export function MyTickets({ requester, requesterId }: { requester: "client" | "therapist"; requesterId: string }) {
  const tickets = useAdminStore((s) => s.tickets).filter((t) => t.requester === requester && t.requesterId === requesterId);
  if (tickets.length === 0) return null;
  return (
    <Card className="mt-6 p-5">
      <h2 className="font-heading text-lg font-bold">Your requests</h2>
      <div className="mt-3 space-y-2">
        {tickets.map((t) => {
          const visible = t.messages.filter((m) => !m.internal);
          const last = visible[visible.length - 1];
          return (
            <div key={t.id} className="rounded-xl border border-[color:var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{t.subject}</p>
                <StatusIndicator status={t.status} />
              </div>
              <p className="text-xs text-ink-muted">{t.id} · {t.category} · {relativeTime(t.createdAt)}</p>
              {last && <p className="mt-2 rounded-lg bg-sage-50 p-2.5 text-sm dark:bg-white/5"><span className="text-xs font-medium text-ink-muted">{last.author}:</span> {last.text}</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// --- Settings (spec §30) -----------------------------------------------------
export function Settings() {
  const { theme, toggleTheme, country, setCountry, currency, setCurrency, timezone, setTimezone, client, resetDemo, pushToast } = useStore();
  const [tab, setTab] = useState("profile");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [language, setLanguage] = useState(client.preferences?.preferredLanguages?.[0] ?? "en");
  const [notif, setNotif] = useState({ email: true, sms: false, push: true, reminders: true, marketing: false });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-heading text-2xl font-bold">Settings</h1>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "profile", label: "Profile" }, { value: "notifications", label: "Notifications" }, { value: "privacy", label: "Privacy & data" }, { value: "security", label: "Security" }]} />

      {tab === "profile" && (
        <div className="mt-5 space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-4"><Avatar src={client.avatarUrl} name={client.displayName} size={64} /><div><p className="font-semibold">{client.displayName}</p><Button size="sm" variant="outline" className="mt-1">Change photo</Button></div></div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Display name"><Input defaultValue={client.displayName} /></Field>
              <Field label="Email"><Input defaultValue="ananya@demo.indiatherapist.com" disabled /></Field>
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="mb-1 font-heading font-bold">Region & language</h3>
            <p className="mb-3 text-xs text-ink-muted">Each preference is independent — your country, language, currency and timezone can be any combination.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Country of residence"><Select value={country} onChange={(e) => setCountry(e.target.value)}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}</Select></Field>
              <Field label="Interface language"><Select value={language} onChange={(e) => setLanguage(e.target.value)}>{LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}</Select></Field>
              <Field label="Currency"><Select value={currency} onChange={(e) => setCurrency(e.target.value)}>{CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}</Select></Field>
              <Field label="Theme"><Button variant="outline" className="w-full" onClick={toggleTheme}>{theme === "dark" ? <><Sun className="h-4 w-4" /> Light</> : <><Moon className="h-4 w-4" /> Dark</>}</Button></Field>
            </div>
            <Field label="Timezone" className="mt-4"><TimezoneSelect value={timezone} onChange={(z) => setTimezone(z, true)} /></Field>
            <p className="mt-2 text-xs text-ink-muted">All appointment dates & times display in this timezone. Your saved choice is kept on refresh.</p>
          </Card>
          <Button onClick={() => pushToast({ title: "Profile saved", variant: "success" })}>Save changes</Button>
        </div>
      )}

      {tab === "notifications" && (
        <Card className="mt-5 divide-y divide-[color:var(--border)] p-0">
          {[
            { k: "email", label: "Email notifications", desc: "Booking confirmations and updates" },
            { k: "sms", label: "SMS notifications", desc: "Text reminders before sessions" },
            { k: "push", label: "Push notifications", desc: "In-app alerts" },
            { k: "reminders", label: "Session reminders", desc: "24h and 1h before your session" },
            { k: "marketing", label: "Marketing & tips", desc: "Occasional wellbeing content" },
          ].map((row) => (
            <div key={row.k} className="flex items-center justify-between p-4">
              <div><p className="text-sm font-medium">{row.label}</p><p className="text-xs text-ink-muted">{row.desc}</p></div>
              <Switch checked={(notif as any)[row.k]} onChange={(v) => setNotif({ ...notif, [row.k]: v })} />
            </div>
          ))}
        </Card>
      )}

      {tab === "privacy" && (
        <div className="mt-5 space-y-3">
          <Card className="flex items-center gap-3 p-4"><Globe className="h-5 w-5 text-forest" /><div className="flex-1"><p className="text-sm font-medium">Consent management</p><p className="text-xs text-ink-muted">Review what you've agreed to</p></div><Button size="sm" variant="outline">Manage</Button></Card>
          <Card className="flex items-center gap-3 p-4"><FileDown className="h-5 w-5 text-forest" /><div className="flex-1"><p className="text-sm font-medium">Export my data</p><p className="text-xs text-ink-muted">Download a copy of your data</p></div><Button size="sm" variant="outline" onClick={() => pushToast({ title: "Data export requested (simulated)", variant: "success" })}>Export</Button></Card>
          <Card className="flex items-center gap-3 border-danger/30 p-4"><Trash2 className="h-5 w-5 text-danger" /><div className="flex-1"><p className="text-sm font-medium">Delete my account</p><p className="text-xs text-ink-muted">Permanently remove your account and data</p></div><Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button></Card>
          <p className="text-center text-xs text-ink-faint">Data tools are simulated for this prototype. No real data is stored on a server.</p>
        </div>
      )}

      {tab === "security" && (
        <div className="mt-5 space-y-3">
          <Card className="p-5"><h3 className="mb-3 font-heading font-bold">Change password</h3><div className="space-y-3"><Field label="Current password"><Input type="password" placeholder="••••••••" /></Field><Field label="New password"><Input type="password" placeholder="••••••••" /></Field><Button size="sm">Update password</Button></div></Card>
          <Card className="flex items-center justify-between p-4"><div><p className="text-sm font-medium">Two-factor authentication</p><p className="text-xs text-ink-muted">Add an extra layer of security</p></div><Switch checked={false} onChange={() => pushToast({ title: "2FA setup (simulated)", variant: "info" })} /></Card>
          <Card className="flex items-center justify-between p-4"><div><p className="text-sm font-medium">Active sessions</p><p className="text-xs text-ink-muted">This device · Chrome · just now</p></div><Button size="sm" variant="ghost">Sign out all</Button></Card>
        </div>
      )}

      <Divider className="my-6" />
      <Card className="flex items-center justify-between border-dashed p-4">
        <div><p className="text-sm font-medium">Reset demo data</p><p className="text-xs text-ink-muted">Restore all demo content to its original state</p></div>
        <Button size="sm" variant="outline" onClick={() => { resetDemo(); pushToast({ title: "Demo reset", variant: "success" }); }}>Reset</Button>
      </Card>

      <ConfirmDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={() => pushToast({ title: "Account deletion simulated", variant: "info" })} title="Delete your account?" description="This would permanently delete your account and all associated data. In this prototype, nothing is actually deleted." confirmLabel="Delete account" tone="danger" />
    </div>
  );
}
