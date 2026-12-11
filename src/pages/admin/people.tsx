import { useState } from "react";
import { Link } from "react-router-dom";
import { Users, UserCheck, Search, Shield, Star, MoreHorizontal, Ban, Eye, Check, X } from "lucide-react";
import { PageTitle, StatCard, DataTable, CardSection, type Column } from "@/components/kit";
import { Button, Badge, Card, Avatar, Input, Select, StatusIndicator, EmptyState, Switch, Tabs, cn } from "@/components/ui";
import { PUBLISHED_THERAPISTS, CLIENTS } from "@/lib/mockData";
import { CATEGORY_LABELS, languageLabel, countryByCode } from "@/lib/taxonomy";
import { relativeTime } from "@/lib/utils";
import type { TherapistPublicProfile, ClientProfile } from "@/lib/types";

export function Therapists() {
  const [q, setQ] = useState("");
  const rows = PUBLISHED_THERAPISTS.filter((t) => t.displayName.toLowerCase().includes(q.toLowerCase())).slice(0, 60);
  const columns: Column<TherapistPublicProfile>[] = [
    { key: "name", header: "Therapist", render: (t) => <div className="flex items-center gap-2"><Avatar src={t.photoUrl} name={t.displayName} size={32} /><div><p className="text-sm font-medium">{t.displayName}</p><p className="text-xs text-ink-muted">{CATEGORY_LABELS[t.category]}</p></div></div> },
    { key: "rating", header: "Rating", hideOnMobile: true, render: (t) => t.isNew ? <Badge tone="lavender">New</Badge> : <span className="flex items-center gap-1 text-sm"><Star className="h-3.5 w-3.5 fill-warning text-warning" />{t.rating.toFixed(1)}</span> },
    { key: "sessions", header: "Sessions", hideOnMobile: true, render: (t) => <span className="text-sm">{t.completedSessions}</span> },
    { key: "status", header: "Status", render: (t) => t.acceptingNewClients ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Paused</Badge> },
    { key: "actions", header: "", render: () => <MoreHorizontal className="h-4 w-4 text-ink-faint" /> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Therapists" subtitle="The verified professionals on the platform." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Published" value={PUBLISHED_THERAPISTS.length} icon={UserCheck} tone="forest" />
        <StatCard label="Accepting clients" value={PUBLISHED_THERAPISTS.filter((t) => t.acceptingNewClients).length} icon={Check} tone="sage" />
        <StatCard label="New this month" value={PUBLISHED_THERAPISTS.filter((t) => t.isNew).length} icon={Star} tone="lavender" />
      </div>
      <div className="relative max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-faint" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search therapists" className="pl-9" /></div>
      <Card className="p-0"><DataTable columns={columns} rows={rows} empty={<EmptyState icon={Users} title="No therapists match" />} /></Card>
    </div>
  );
}

export function Clients() {
  const [q, setQ] = useState("");
  const rows = CLIENTS.filter((c) => c.displayName.toLowerCase().includes(q.toLowerCase()));
  const columns: Column<ClientProfile>[] = [
    { key: "name", header: "Client", render: (c) => <div className="flex items-center gap-2"><Avatar name={c.displayName} size={32} /><span className="text-sm font-medium">{c.displayName}</span></div> },
    { key: "country", header: "Country", hideOnMobile: true, render: (c) => <span className="text-sm">{countryByCode(c.country)?.flag} {c.country}</span> },
    { key: "joined", header: "Joined", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{relativeTime(c.joinedAt)}</span> },
    { key: "status", header: "Status", render: () => <Badge tone="success">Active</Badge> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Clients" subtitle="Registered members. Personal data is minimized and protected." />
      <div className="relative max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-faint" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients" className="pl-9" /></div>
      <Card className="p-0"><DataTable columns={columns} rows={rows} empty={<EmptyState icon={Users} title="No clients match" />} /></Card>
      <p className="text-xs text-ink-muted">Admins see only the minimum needed for support. Health information is never exposed here.</p>
    </div>
  );
}

// --- Permissions (spec §26) --------------------------------------------------
const ADMIN_USERS = [
  { id: "ad1", name: "Platform Owner", role: "super_admin", email: "owner@indiatherapist.demo" },
  { id: "ad2", name: "R. Menon", role: "verification_admin", email: "r.menon@indiatherapist.demo" },
  { id: "ad3", name: "A. Banerjee", role: "finance_admin", email: "a.banerjee@indiatherapist.demo" },
  { id: "ad4", name: "S. Pillai", role: "support_admin", email: "s.pillai@indiatherapist.demo" },
];
const CAPABILITIES = ["Verify applications", "Manage therapists", "Process refunds", "Manage payouts", "Moderate reviews", "Handle support", "Edit content", "Manage admins"];
const ROLE_CAPS: Record<string, number[]> = {
  super_admin: [0, 1, 2, 3, 4, 5, 6, 7],
  verification_admin: [0, 1],
  finance_admin: [2, 3],
  support_admin: [4, 5],
};
export function Permissions() {
  const [tab, setTab] = useState("members");
  return (
    <div className="space-y-5">
      <PageTitle title="Roles & permissions" subtitle="Who can do what. Least-privilege by default." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "members", label: "Admin members" }, { value: "matrix", label: "Permission matrix" }]} />
      {tab === "members" ? (
        <div className="space-y-2">
          {ADMIN_USERS.map((u) => (
            <Card key={u.id} className="flex items-center gap-3 p-4">
              <Avatar name={u.name} size={40} />
              <div className="flex-1"><p className="text-sm font-medium">{u.name}</p><p className="text-xs text-ink-muted">{u.email}</p></div>
              <Badge tone="forest">{u.role.replace(/_/g, " ")}</Badge>
              <Button size="sm" variant="ghost">Edit</Button>
            </Card>
          ))}
          <Button variant="outline"><Shield className="h-4 w-4" /> Invite admin</Button>
        </div>
      ) : (
        <Card className="scroll-area overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-[color:var(--border)]"><th className="p-3 text-left font-medium text-ink-muted">Capability</th>{Object.keys(ROLE_CAPS).map((r) => <th key={r} className="p-3 text-center text-xs font-medium capitalize text-ink-muted">{r.replace(/_admin/, "").replace(/_/g, " ")}</th>)}</tr></thead>
            <tbody>
              {CAPABILITIES.map((cap, ci) => (
                <tr key={cap} className="border-b border-[color:var(--border)] last:border-0">
                  <td className="p-3">{cap}</td>
                  {Object.keys(ROLE_CAPS).map((r) => <td key={r} className="p-3 text-center">{ROLE_CAPS[r].includes(ci) ? <Check className="mx-auto h-4 w-4 text-success" /> : <X className="mx-auto h-4 w-4 text-ink-faint" />}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
