import { useState } from "react";
import {
  Tags, FileText, ScrollText, History, Settings as SettingsIcon, Plus, Pencil, Trash2,
  Globe, Check, Save, Search, Shield, FlaskConical, Eye,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, InfoRow, CardSection, type Column } from "@/components/kit";
import { Button, Badge, Card, Tabs, Input, Field, Switch, Select, EmptyState, Chip, SegmentedControl, cn } from "@/components/ui";
import { CONCERNS, APPROACHES, CLIENT_POPULATIONS, LANGUAGES, COUNTRIES, CURRENCIES, CATEGORY_LABELS } from "@/lib/taxonomy";
import { AUDIT_EVENTS, POLICY_VERSIONS } from "@/lib/mockData";
import { relativeTime } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { AuditEvent } from "@/lib/types";

// --- Categories / taxonomy (spec §28) ----------------------------------------
export function Categories() {
  const [tab, setTab] = useState("concerns");
  const data: Record<string, { label: string }[]> = {
    concerns: CONCERNS.map((c) => ({ label: c.label })),
    approaches: APPROACHES.map((a) => ({ label: a })),
    populations: CLIENT_POPULATIONS.map((p) => ({ label: p })),
    categories: Object.values(CATEGORY_LABELS).map((l) => ({ label: l })),
  };
  return (
    <div className="space-y-5">
      <PageTitle title="Categories & taxonomy" subtitle="Manage the concepts therapists and clients choose from." actions={<Button><Plus className="h-4 w-4" /> Add</Button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "concerns", label: "Concerns", count: CONCERNS.length }, { value: "approaches", label: "Approaches", count: APPROACHES.length }, { value: "populations", label: "Populations" }, { value: "categories", label: "Professional types" }]} />
      <div className="grid gap-2 sm:grid-cols-2">
        {data[tab].map((item, i) => (
          <Card key={i} className="flex items-center gap-2 p-3">
            <span className="flex-1 text-sm font-medium">{item.label}</span>
            <button className="text-ink-faint hover:text-forest"><Pencil className="h-3.5 w-3.5" /></button>
            <button className="text-ink-faint hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button>
          </Card>
        ))}
      </div>
    </div>
  );
}

// --- Content (spec §28) ------------------------------------------------------
const CONTENT_ITEMS = [
  { id: "c1", type: "Blog post", title: "Understanding anxiety in the Indian context", status: "published", updated: new Date(Date.now() - 3 * 86400_000).toISOString() },
  { id: "c2", type: "Resource", title: "A beginner's guide to therapy", status: "published", updated: new Date(Date.now() - 8 * 86400_000).toISOString() },
  { id: "c3", type: "Blog post", title: "Supporting NRI mental health", status: "draft", updated: new Date(Date.now() - 1 * 86400_000).toISOString() },
  { id: "c4", type: "Page", title: "About India Therapist", status: "published", updated: new Date(Date.now() - 20 * 86400_000).toISOString() },
  { id: "c5", type: "Crisis resource", title: "India helpline directory", status: "published", updated: new Date(Date.now() - 40 * 86400_000).toISOString() },
];
export function Content() {
  const [q, setQ] = useState("");
  const columns: Column<typeof CONTENT_ITEMS[number]>[] = [
    { key: "title", header: "Title", render: (c) => <div><p className="text-sm font-medium">{c.title}</p><p className="text-xs text-ink-muted">{c.type}</p></div> },
    { key: "status", header: "Status", render: (c) => <Badge tone={c.status === "published" ? "success" : "neutral"}>{c.status}</Badge> },
    { key: "updated", header: "Updated", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{relativeTime(c.updated)}</span> },
    { key: "action", header: "", render: () => <Pencil className="h-4 w-4 text-ink-faint" /> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Content" subtitle="Blog, resources, pages and crisis information." actions={<Button><Plus className="h-4 w-4" /> New content</Button>} />
      <div className="relative max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-faint" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search content" className="pl-9" /></div>
      <Card className="p-0"><DataTable columns={columns} rows={CONTENT_ITEMS.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()))} empty={<EmptyState icon={FileText} title="No content" />} /></Card>
    </div>
  );
}

// --- Policies (spec §28) -----------------------------------------------------
export function Policies() {
  const { pushToast } = useStore();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Policies" subtitle="Legal documents and version history." />
      <div className="space-y-2">
        {POLICY_VERSIONS.map((p) => (
          <Card key={p.type} className="flex items-center gap-3 p-4">
            <ScrollText className="h-5 w-5 text-forest" />
            <div className="flex-1"><p className="text-sm font-medium capitalize">{p.type === "teletherapy" ? "Teletherapy consent" : p.type} policy</p><p className="text-xs text-ink-muted">Effective {p.effectiveDate}</p></div>
            <Badge tone="neutral">v{p.version}</Badge>
            <Button size="sm" variant="ghost"><Eye className="h-3.5 w-3.5" /></Button>
            <Button size="sm" variant="outline">New version</Button>
          </Card>
        ))}
      </div>
      <Card className="flex items-start gap-3 p-4">
        <Shield className="mt-0.5 h-5 w-5 text-forest" />
        <p className="text-sm text-ink-muted">Publishing a new version prompts users to re-acknowledge on their next visit. Consent timestamps are recorded (simulated).</p>
      </Card>
      <Button onClick={() => pushToast({ title: "Policy saved", variant: "success" })}><Save className="h-4 w-4" /> Save</Button>
    </div>
  );
}

// --- Audit logs (spec §26) ---------------------------------------------------
export function AuditLogs() {
  const [q, setQ] = useState("");
  const columns: Column<AuditEvent>[] = [
    { key: "action", header: "Action", render: (e) => <div><p className="text-sm font-medium">{e.action}</p><p className="text-xs text-ink-muted">{e.reason}</p></div> },
    { key: "actor", header: "Actor", render: (e) => <div><p className="text-sm">{e.actor}</p><p className="text-xs text-ink-muted capitalize">{e.actorRole.replace(/_/g, " ")}</p></div> },
    { key: "target", header: "Target", hideOnMobile: true, render: (e) => <span className="font-mono text-xs">{e.target}</span> },
    { key: "when", header: "When", hideOnMobile: true, render: (e) => <span className="text-sm text-ink-muted">{relativeTime(e.at)}</span> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Audit logs" subtitle="Every sensitive admin action is recorded." />
      <div className="relative max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-faint" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actions" className="pl-9" /></div>
      <Card className="p-0"><DataTable columns={columns} rows={AUDIT_EVENTS.filter((e) => (e.action + e.actor).toLowerCase().includes(q.toLowerCase()))} empty={<EmptyState icon={History} title="No audit events" />} /></Card>
    </div>
  );
}

// --- Platform settings (spec §26) --------------------------------------------
export function Settings() {
  const { pushToast } = useStore();
  const [tab, setTab] = useState("general");
  const [flags, setFlags] = useState({ matching: true, packages: true, introCall: true, waitlist: false, group: false });
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Platform settings" />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "general", label: "General" }, { value: "flags", label: "Feature flags" }, { value: "regions", label: "Regions" }]} />
      {tab === "general" && (
        <div className="space-y-4">
          <Card className="p-5"><div className="grid gap-4 sm:grid-cols-2"><Field label="Platform name"><Input defaultValue="India Therapist" /></Field><Field label="Support email"><Input defaultValue="support@indiatherapist.demo" /></Field></div><Field label="Default currency" className="mt-4"><Select>{CURRENCIES.map((c) => <option key={c.code}>{c.code}</option>)}</Select></Field></Card>
          <Button onClick={() => pushToast({ title: "Settings saved", variant: "success" })}><Save className="h-4 w-4" /> Save</Button>
        </div>
      )}
      {tab === "flags" && (
        <Card className="divide-y divide-[color:var(--border)] p-0">
          {[{ k: "matching", l: "Guided matching", d: "Preference-based therapist suggestions" }, { k: "packages", l: "Session packages", d: "Allow multi-session bundles" }, { k: "introCall", l: "Free intro calls", d: "15-minute consultations" }, { k: "waitlist", l: "Waitlists", d: "Join a waitlist when fully booked" }, { k: "group", l: "Group sessions", d: "Experimental" }].map((f) => (
            <div key={f.k} className="flex items-center justify-between p-4"><div><p className="text-sm font-medium">{f.l}</p><p className="text-xs text-ink-muted">{f.d}</p></div><Switch checked={(flags as any)[f.k]} onChange={(v) => setFlags({ ...flags, [f.k]: v })} /></div>
          ))}
        </Card>
      )}
      {tab === "regions" && (
        <Card className="p-5">
          <h3 className="mb-2 font-heading font-bold">Supported countries</h3>
          <div className="flex flex-wrap gap-2">{COUNTRIES.map((c) => <Chip key={c.code} active>{c.flag} {c.name}</Chip>)}</div>
          <h3 className="mb-2 mt-5 font-heading font-bold">Currencies</h3>
          <div className="flex flex-wrap gap-2">{CURRENCIES.map((c) => <Chip key={c.code} active>{c.code}</Chip>)}</div>
        </Card>
      )}
    </div>
  );
}
