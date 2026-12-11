// ============================================================================
// Client & Therapist management — directories + detail pages (spec §10, §11).
// All record data comes from the shared stores; sensitive actions require a
// reason + confirmation and respect the admin role (demo-only).
// ============================================================================
import { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Users, UserCheck, Check, Star, ArrowLeft, Ban, RotateCcw, KeyRound, Mail,
  ShieldAlert, CalendarClock, Receipt, LifeBuoy, FileText, Wallet, StickyNote, Lock,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, type Column } from "@/components/kit";
import { Button, Badge, Card, Avatar, Input, Select, Tabs, StatusIndicator, EmptyState, ConfirmDialog, RatingStars, cn } from "@/components/ui";
import { StatusBadge, KeyVal, RestrictedNote, SimulatedPill, Toolbar, ExportMenu, SearchInput } from "@/components/admin/ui";
import { PUBLISHED_THERAPISTS, CLIENTS, getTherapist } from "@/lib/mockData";
import { CATEGORY_LABELS, languageLabel, countryByCode, concernLabel } from "@/lib/taxonomy";
import { relativeTime, formatDateInZone, formatMoney } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { useAdminStore } from "@/lib/adminStore";
import { can } from "@/lib/adminData";
import type { TherapistPublicProfile, ClientProfile } from "@/lib/types";

const getClient = (id: string) => CLIENTS.find((c) => c.id === id);

// --- Clients directory ------------------------------------------------------
export function Clients() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const appointments = useStore((s) => s.appointments);
  const bookingCount = (id: string) => appointments.filter((a) => a.clientId === id).length;
  const rows = CLIENTS.filter((c) => `${c.displayName} ${c.email} ${c.country}`.toLowerCase().includes(q.toLowerCase()));
  const columns: Column<ClientProfile>[] = [
    { key: "name", header: "Client", render: (c) => <div className="flex items-center gap-2"><Avatar name={c.displayName} size={32} /><div><p className="text-sm font-medium">{c.displayName}</p><p className="text-xs text-ink-faint">{c.id}</p></div></div> },
    { key: "country", header: "Country", hideOnMobile: true, render: (c) => <span className="text-sm">{countryByCode(c.country)?.flag} {c.country}</span> },
    { key: "prefs", header: "Prefs", hideOnMobile: true, render: (c) => <span className="text-xs text-ink-muted">{c.currency} · {c.timezone.split("/").pop()}</span> },
    { key: "joined", header: "Joined", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{relativeTime(c.joinedAt)}</span> },
    { key: "bookings", header: "Bookings", hideOnMobile: true, render: (c) => <span className="text-sm tabular-nums">{bookingCount(c.id)}</span> },
    { key: "status", header: "Status", render: () => <Badge tone="success">Active</Badge> },
  ];
  return (
    <div>
      <PageTitle title="Clients" subtitle="Registered members. Personal data is minimized and protected." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total clients" value="1,180" icon={Users} tone="forest" />
        <StatCard label="Active (30d)" value="742" icon={UserCheck} tone="sage" />
        <StatCard label="New this week" value="63" icon={Star} tone="lavender" />
        <StatCard label="With open tickets" value={useAdminStore.getState().tickets.filter((t) => t.requester === "client" && t.status !== "resolved").length} icon={LifeBuoy} tone="warning" />
      </div>
      <Toolbar right={<ExportMenu />}><SearchInput value={q} onChange={setQ} placeholder="Search by name, email, country…" /></Toolbar>
      <DataTable columns={columns} rows={rows} onRowClick={(c) => nav(`/admin/clients/${c.id}`)} empty={<Card className="p-10"><EmptyState icon={Users} title="No clients match" /></Card>} />
      <p className="mt-3 text-xs text-ink-muted">Admins see only the minimum needed for support. Clinical notes and therapy content are never exposed here.</p>
    </div>
  );
}

// --- Client detail ----------------------------------------------------------
export function ClientDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const admin = useAdminStore();
  const { appointments, payments, refunds } = useStore();
  const client = getClient(id);
  const [tab, setTab] = useState("overview");
  const [confirm, setConfirm] = useState<null | "suspend" | "reset" | "verify" | "delete">(null);
  const [notes, setNotes] = useState<{ text: string; at: string; by: string }[]>([]);
  const [note, setNote] = useState("");

  if (!client) return <Card className="p-10"><EmptyState icon={Users} title="Client not found" action={<Link to="/admin/clients"><Button variant="outline">Back to clients</Button></Link>} /></Card>;

  const myAppts = appointments.filter((a) => a.clientId === id);
  const myPays = payments.filter((p) => p.clientId === id);
  const myRefunds = refunds.filter((r) => myPays.some((p) => p.id === r.paymentId) || (r as any).clientId === id);
  const myTickets = admin.tickets.filter((t) => t.requester === "client" && t.requesterId === id);
  const canManage = can(admin.adminRole, "clients", "edit");

  const tabs = [
    { value: "overview", label: "Overview" },
    { value: "appointments", label: "Appointments", count: myAppts.length },
    { value: "transactions", label: "Transactions", count: myPays.length },
    { value: "support", label: "Support", count: myTickets.length },
    { value: "privacy", label: "Consent & privacy" },
    { value: "notes", label: "Internal notes" },
  ];

  const confirmActions: Record<string, { title: string; label: string; tone: "primary" | "danger"; run: (reason?: string) => void }> = {
    suspend: { title: "Suspend account", label: "Suspend", tone: "danger", run: (r) => admin && useStore.getState().pushToast({ title: `Account suspended (simulated)${r ? " — " + r : ""}`, variant: "warning" }) },
    reset: { title: "Send password-reset assistance", label: "Send", tone: "primary", run: () => useStore.getState().pushToast({ title: "Reset link sent (simulated)", variant: "success" }) },
    verify: { title: "Resend verification message", label: "Resend", tone: "primary", run: () => useStore.getState().pushToast({ title: "Verification resent (simulated)", variant: "success" }) },
    delete: { title: "Start account-deletion workflow", label: "Start deletion", tone: "danger", run: (r) => useStore.getState().pushToast({ title: `Deletion workflow started (simulated)${r ? " — " + r : ""}`, variant: "warning" }) },
  };

  return (
    <div>
      <Link to="/admin/clients" className="mb-3 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-forest"><ArrowLeft className="h-4 w-4" /> Clients</Link>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Avatar name={client.displayName} size={56} />
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-bold">{client.displayName}</h1>
          <p className="text-sm text-ink-muted">{client.id} · joined {formatDateInZone(client.joinedAt, admin.adminTimezone)}</p>
        </div>
        <Badge tone="success">Active</Badge>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={tabs} />

      {tab === "overview" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <h3 className="mb-3 font-heading font-bold">Account information</h3>
            <KeyVal label="Full name">{client.fullName}</KeyVal>
            <KeyVal label="Email">{client.email}</KeyVal>
            <KeyVal label="Phone">{client.phone ?? "—"}</KeyVal>
            <KeyVal label="Country">{countryByCode(client.country)?.flag} {countryByCode(client.country)?.name ?? client.country}</KeyVal>
            <KeyVal label="Currency">{client.currency}</KeyVal>
            <KeyVal label="Timezone">{client.timezone}</KeyVal>
            <KeyVal label="Saved therapists">{client.savedTherapistIds.length}</KeyVal>
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 font-heading font-bold">Administrative actions</h3>
            {!canManage && <RestrictedNote>Your role ({admin.adminRole.replace(/_/g, " ")}) can view but not modify client accounts.</RestrictedNote>}
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" disabled={!canManage} onClick={() => setConfirm("verify")}><Mail className="h-4 w-4" /> Resend verification</Button>
              <Button variant="outline" className="w-full justify-start" disabled={!canManage} onClick={() => setConfirm("reset")}><KeyRound className="h-4 w-4" /> Password-reset assistance</Button>
              <Button variant="outline" className="w-full justify-start" disabled={!canManage} onClick={() => setConfirm("suspend")}><Ban className="h-4 w-4" /> Suspend account</Button>
              <Button variant="danger" className="w-full justify-start" disabled={!canManage} onClick={() => setConfirm("delete")}><ShieldAlert className="h-4 w-4" /> Account-deletion workflow</Button>
            </div>
            <p className="mt-3 text-xs text-ink-faint">Admins cannot view passwords or impersonate clients. Sensitive actions require a reason and are audited.</p>
          </Card>
        </div>
      )}

      {tab === "appointments" && (
        <Card className="mt-4 p-0"><DataTable rows={myAppts} empty={<div className="p-8"><EmptyState icon={CalendarClock} title="No appointments" /></div>} columns={[
          { key: "when", header: "When", render: (a) => <span className="text-sm">{formatDateInZone(a.startISO, admin.adminTimezone)}</span> },
          { key: "therapist", header: "Therapist", render: (a) => <span className="text-sm">{getTherapist(a.therapistId)?.displayName ?? "—"}</span> },
          { key: "type", header: "Type", hideOnMobile: true, render: (a) => <span className="text-sm capitalize">{a.sessionType}</span> },
          { key: "status", header: "Status", render: (a) => <StatusIndicator status={a.status} /> },
        ]} /></Card>
      )}

      {tab === "transactions" && (
        <Card className="mt-4 p-0"><DataTable rows={myPays} empty={<div className="p-8"><EmptyState icon={Receipt} title="No transactions" /></div>} columns={[
          { key: "id", header: "Payment", render: (p) => <span className="font-mono text-xs">{p.id}</span> },
          { key: "amount", header: "Amount", render: (p) => <span className="text-sm font-medium">{formatMoney(p.totalUSD, p.currency)}</span> },
          { key: "method", header: "Method", hideOnMobile: true, render: (p) => <span className="text-sm capitalize">{p.method.replace(/_/g, " ")}</span> },
          { key: "status", header: "Status", render: (p) => <StatusIndicator status={p.status} /> },
          { key: "when", header: "Date", hideOnMobile: true, render: (p) => <span className="text-sm text-ink-muted">{relativeTime(p.createdAt)}</span> },
        ]} /></Card>
      )}

      {tab === "support" && (
        <div className="mt-4 space-y-2">
          {myTickets.length === 0 ? <Card className="p-8"><EmptyState icon={LifeBuoy} title="No support tickets" /></Card> : myTickets.map((t) => (
            <Link key={t.id} to="/admin/support" className="block rounded-xl border border-[color:var(--border)] p-3 hover:border-forest/40">
              <div className="flex items-center justify-between"><p className="text-sm font-medium">{t.subject}</p><StatusBadge status={t.status} /></div>
              <p className="text-xs text-ink-faint">{t.id} · {t.category} · {relativeTime(t.createdAt)}</p>
            </Link>
          ))}
        </div>
      )}

      {tab === "privacy" && (
        <Card className="mt-4 p-5">
          <RestrictedNote>Consent and privacy records are shown here. Clinical/therapy content is never included.</RestrictedNote>
          <KeyVal label="Terms accepted">Yes · v3 (simulated)</KeyVal>
          <KeyVal label="Privacy policy accepted">Yes · v3</KeyVal>
          <KeyVal label="Marketing consent">{myRefunds.length >= 0 ? "Opted out" : "—"}</KeyVal>
          <KeyVal label="Data-access requests">{admin.privacyRequests.filter((p) => p.requesterName === client.displayName).length}</KeyVal>
          <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" disabled={!can(admin.adminRole, "privacy", "view")}>Record data-access request</Button></div>
        </Card>
      )}

      {tab === "notes" && (
        <Card className="mt-4 p-5">
          <h3 className="mb-2 font-heading font-bold">Internal operational notes</h3>
          <div className="space-y-2">
            {notes.length === 0 && <p className="text-sm text-ink-faint">No internal notes yet.</p>}
            {notes.map((n, i) => <div key={i} className="rounded-lg border border-[color:var(--border)] p-2.5 text-sm"><p className="text-xs text-ink-faint">{n.by} · {relativeTime(n.at)}</p>{n.text}</div>)}
          </div>
          <div className="mt-3 flex gap-2">
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note…" />
            <Button onClick={() => { if (note.trim()) { setNotes([{ text: note.trim(), at: new Date().toISOString(), by: admin.adminName }, ...notes]); setNote(""); } }}>Add</Button>
          </div>
        </Card>
      )}

      {confirm && (
        <ConfirmDialog
          open
          onClose={() => setConfirm(null)}
          onConfirm={(reason) => confirmActions[confirm].run(reason)}
          title={confirmActions[confirm].title}
          tone={confirmActions[confirm].tone}
          confirmLabel={confirmActions[confirm].label}
          reasonPrompt={confirm === "suspend" || confirm === "delete" ? "Reason (required, audited)" : undefined}
          description="This is a simulated administrative action in the demonstration environment."
        />
      )}
    </div>
  );
}

// --- Therapists directory ---------------------------------------------------
export function Therapists() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const rows = PUBLISHED_THERAPISTS
    .filter((t) => (status === "all" ? true : status === "accepting" ? t.acceptingNewClients : status === "paused" ? !t.acceptingNewClients : status === "new" ? t.isNew : true))
    .filter((t) => `${t.displayName} ${CATEGORY_LABELS[t.category]}`.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 80);
  const columns: Column<TherapistPublicProfile>[] = [
    { key: "name", header: "Therapist", render: (t) => <div className="flex items-center gap-2"><Avatar src={t.photoUrl} name={t.displayName} size={32} /><div><p className="text-sm font-medium">{t.displayName}</p><p className="text-xs text-ink-faint">{CATEGORY_LABELS[t.category]}</p></div></div> },
    { key: "country", header: "Languages", hideOnMobile: true, render: (t) => <span className="text-xs text-ink-muted">{t.languages.slice(0, 3).map(languageLabel).join(", ")}</span> },
    { key: "exp", header: "Exp.", hideOnMobile: true, render: (t) => <span className="text-sm">{t.yearsExperience}y</span> },
    { key: "rating", header: "Rating", hideOnMobile: true, render: (t) => t.isNew ? <Badge tone="lavender">New</Badge> : <span className="flex items-center gap-1 text-sm"><Star className="h-3.5 w-3.5 fill-warning text-warning" />{t.rating.toFixed(1)} ({t.reviewCount})</span> },
    { key: "verif", header: "Verification", hideOnMobile: true, render: (t) => <StatusBadge status={t.verified ? "verified" : "pending"} /> },
    { key: "status", header: "Status", render: (t) => t.acceptingNewClients ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Paused</Badge> },
  ];
  return (
    <div>
      <PageTitle title="Therapists" subtitle="The verified professionals on the platform." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Published" value={PUBLISHED_THERAPISTS.length} icon={UserCheck} tone="forest" />
        <StatCard label="Accepting" value={PUBLISHED_THERAPISTS.filter((t) => t.acceptingNewClients).length} icon={Check} tone="sage" />
        <StatCard label="New" value={PUBLISHED_THERAPISTS.filter((t) => t.isNew).length} icon={Star} tone="lavender" />
        <StatCard label="Total records" value="500" icon={Users} tone="warning" />
      </div>
      <Toolbar right={<ExportMenu />}>
        <SearchInput value={q} onChange={setQ} placeholder="Search therapists…" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 w-36 text-sm"><option value="all">All</option><option value="accepting">Accepting</option><option value="paused">Paused</option><option value="new">New</option></Select>
      </Toolbar>
      <DataTable columns={columns} rows={rows} onRowClick={(t) => nav(`/admin/therapists/${t.id}`)} empty={<Card className="p-10"><EmptyState icon={Users} title="No therapists match" /></Card>} />
    </div>
  );
}

// --- Therapist detail -------------------------------------------------------
export function TherapistDetail() {
  const { id = "" } = useParams();
  const admin = useAdminStore();
  const { appointments, reviews } = useStore();
  const t = getTherapist(id) ?? PUBLISHED_THERAPISTS.find((x) => x.id === id);
  const [tab, setTab] = useState("overview");
  const [confirm, setConfirm] = useState<null | "pause" | "suspend">(null);

  if (!t) return <Card className="p-10"><EmptyState icon={Users} title="Therapist not found" action={<Link to="/admin/therapists"><Button variant="outline">Back</Button></Link>} /></Card>;

  const myAppts = appointments.filter((a) => a.therapistId === t.id);
  const myReviews = reviews.filter((r) => r.therapistId === t.id && r.state === "published");
  const canManage = can(admin.adminRole, "therapists", "edit");

  return (
    <div>
      <Link to="/admin/therapists" className="mb-3 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-forest"><ArrowLeft className="h-4 w-4" /> Therapists</Link>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Avatar src={t.photoUrl} name={t.displayName} size={56} />
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-bold">{t.displayName}</h1>
          <p className="text-sm text-ink-muted">{t.title} · {CATEGORY_LABELS[t.category]} · {t.id}</p>
        </div>
        <StatusBadge status={t.verified ? "verified" : "pending"} />
        {t.acceptingNewClients ? <Badge tone="success">Accepting</Badge> : <Badge tone="neutral">Paused</Badge>}
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: "overview", label: "Overview" },
        { value: "appointments", label: "Appointments", count: myAppts.length },
        { value: "reviews", label: "Reviews", count: myReviews.length },
        { value: "credentials", label: "Credentials" },
        { value: "actions", label: "Actions" },
      ]} />

      {tab === "overview" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <h3 className="mb-3 font-heading font-bold">Profile</h3>
            <KeyVal label="Experience">{t.yearsExperience} years</KeyVal>
            <KeyVal label="Languages">{t.languages.map(languageLabel).join(", ")}</KeyVal>
            <KeyVal label="Specialties">{t.concerns.slice(0, 6).map(concernLabel).join(", ")}</KeyVal>
            <KeyVal label="Timezone">{t.timezone}</KeyVal>
            <KeyVal label="Rating">{t.isNew ? "New" : `${t.rating.toFixed(1)} (${t.reviewCount} reviews)`}</KeyVal>
            <KeyVal label="Completed sessions">{t.completedSessions}</KeyVal>
            <KeyVal label="Pricing">{t.pricing.map((p) => `${p.duration}m ${formatMoney(p.individualFeeUSD, t.currency)}`).join(" · ")}</KeyVal>
          </Card>
          <div className="space-y-3">
            <StatCard label="Lifetime sessions" value={t.completedSessions} icon={CalendarClock} />
            <StatCard label="Published reviews" value={myReviews.length} icon={Star} tone="lavender" />
          </div>
        </div>
      )}

      {tab === "appointments" && (
        <Card className="mt-4 p-0"><DataTable rows={myAppts} empty={<div className="p-8"><EmptyState icon={CalendarClock} title="No appointments" /></div>} columns={[
          { key: "when", header: "When", render: (a) => <span className="text-sm">{formatDateInZone(a.startISO, admin.adminTimezone)}</span> },
          { key: "type", header: "Type", hideOnMobile: true, render: (a) => <span className="text-sm capitalize">{a.sessionType}</span> },
          { key: "status", header: "Status", render: (a) => <StatusIndicator status={a.status} /> },
        ]} /></Card>
      )}

      {tab === "reviews" && (
        <div className="mt-4 space-y-2">
          {myReviews.length === 0 ? <Card className="p-8"><EmptyState icon={Star} title="No published reviews" /></Card> : myReviews.map((r) => (
            <Card key={r.id} className="p-4"><RatingStars value={r.overall} />{r.text && <p className="mt-1.5 text-sm">"{r.text}"</p>}<p className="mt-1 text-xs text-ink-faint">{relativeTime(r.createdAt)}{r.anonymous ? " · Anonymous" : ""}</p></Card>
          ))}
        </div>
      )}

      {tab === "credentials" && (
        <Card className="mt-4 p-5">
          <RestrictedNote>Credential documents are accessible only to Credential Verification and Super Admin roles.</RestrictedNote>
          <h3 className="mb-2 font-heading font-bold">Registrations</h3>
          {t.registrations.map((r, i) => <KeyVal key={i} label={r.authority}>{r.verified ? <Badge tone="success">Verified</Badge> : <Badge tone="warning">Pending</Badge>}</KeyVal>)}
          <h3 className="mb-2 mt-4 font-heading font-bold">Qualifications</h3>
          {t.qualifications.map((qf, i) => <KeyVal key={i} label={qf.degree}>{qf.institution} · {qf.year}</KeyVal>)}
          <div className="mt-3"><Link to="/admin/verification"><Button size="sm" variant="outline" disabled={!can(admin.adminRole, "verification", "view")}><FileText className="h-3.5 w-3.5" /> Open verification</Button></Link></div>
        </Card>
      )}

      {tab === "actions" && (
        <Card className="mt-4 p-5">
          {!canManage && <RestrictedNote>Your role can view but not modify therapist records.</RestrictedNote>}
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" disabled={!canManage} onClick={() => setConfirm("pause")}><RotateCcw className="h-4 w-4" /> {t.acceptingNewClients ? "Pause new bookings" : "Resume bookings"}</Button>
            <Button variant="outline" className="w-full justify-start" disabled={!can(admin.adminRole, "complaints", "view")} onClick={() => setConfirm("suspend")}><Ban className="h-4 w-4" /> Suspend pending review</Button>
            <Link to="/admin/earnings" className="block"><Button variant="ghost" className="w-full justify-start"><Wallet className="h-4 w-4" /> View earnings & payouts</Button></Link>
          </div>
        </Card>
      )}

      {confirm && (
        <ConfirmDialog open onClose={() => setConfirm(null)} onConfirm={(r) => useStore.getState().pushToast({ title: `${confirm === "pause" ? "Booking status updated" : "Therapist suspended pending review"} (simulated)${r ? " — " + r : ""}`, variant: "warning" })}
          title={confirm === "pause" ? "Change booking availability" : "Suspend therapist"} tone={confirm === "suspend" ? "danger" : "primary"}
          confirmLabel={confirm === "pause" ? "Update" : "Suspend"} reasonPrompt={confirm === "suspend" ? "Reason (required, audited)" : undefined}
          description="Simulated administrative action. Existing confirmed appointments are not changed." />
      )}
    </div>
  );
}
