import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Star, Users, Search, Eye, Send, Flag, MessageSquare, Plus, Trash2, Save, ExternalLink,
  CheckCircle2, Reply, Filter,
} from "lucide-react";
import { PageTitle, StatCard, InfoRow, CardSection, DataTable, type Column } from "@/components/kit";
import { Button, Badge, Card, Avatar, Field, Input, Textarea, Switch, Tabs, EmptyState, RatingStars, Chip, SegmentedControl, Modal, Progress, cn } from "@/components/ui";
import { useStore, selectTherapistAppointments } from "@/lib/store";
import { DEMO_THERAPIST, CLIENTS } from "@/lib/mockData";
import { therapistReviewData } from "@/lib/reviews";
import { CONCERNS, LANGUAGES } from "@/lib/taxonomy";
import { formatDateInZone, relativeTime } from "@/lib/utils";
import type { ClientProfile, Review } from "@/lib/types";

const me = DEMO_THERAPIST;

// --- Clients (spec §25) ------------------------------------------------------
export function Clients() {
  const therapistAppointments = useStore(selectTherapistAppointments);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<ClientProfile | null>(null);
  const clientIds = Array.from(new Set(therapistAppointments.map((a) => a.clientId)));
  const clients = clientIds.map((id) => CLIENTS.find((c) => c.id === id)).filter(Boolean) as ClientProfile[];
  const filtered = clients.filter((c) => c.displayName.toLowerCase().includes(q.toLowerCase()));
  const tz = me.timezone;

  const sessionsWith = (id: string) => therapistAppointments.filter((a) => a.clientId === id);

  const columns: Column<ClientProfile>[] = [
    { key: "name", header: "Client", render: (c) => <div className="flex items-center gap-2"><Avatar name={c.displayName} size={32} /><span className="text-sm font-medium">{c.displayName}</span></div> },
    { key: "sessions", header: "Sessions", render: (c) => <span className="text-sm">{sessionsWith(c.id).filter((a) => a.status === "completed").length}</span> },
    { key: "last", header: "Last seen", hideOnMobile: true, render: (c) => <span className="text-sm text-ink-muted">{relativeTime(c.joinedAt)}</span> },
    { key: "view", header: "", render: () => <Eye className="h-4 w-4 text-ink-faint" /> },
  ];

  return (
    <div className="space-y-5">
      <PageTitle title="Clients" subtitle="People you've worked with. Their privacy is protected — you only see what's needed." />
      <div className="relative max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-faint" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients" className="pl-9" /></div>
      <Card className="p-0">
        <DataTable columns={columns} rows={filtered} onRowClick={setSelected} empty={<EmptyState icon={Users} title="No clients yet" description="Clients appear here after their first session with you." />} />
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.displayName} size="md">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3"><Avatar name={selected.displayName} size={56} /><div><p className="font-semibold">{selected.displayName}</p><p className="text-xs text-ink-muted">{selected.timezone.replace("_", " ")}</p></div></div>
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Total sessions" value={sessionsWith(selected.id).length} />
              <StatCard label="Completed" value={sessionsWith(selected.id).filter((a) => a.status === "completed").length} tone="sage" />
            </div>
            <div><p className="mb-2 text-sm font-medium">Session history</p><div className="space-y-1.5">{sessionsWith(selected.id).slice(0, 5).map((a) => <div key={a.id} className="flex items-center justify-between rounded-lg border border-[color:var(--border)] p-2 text-sm"><span>{formatDateInZone(a.startISO, tz)}</span><StatusIndicatorText status={a.status} /></div>)}</div></div>
            <div className="flex gap-2"><Button className="flex-1"><MessageSquare className="h-4 w-4" /> Message</Button><Button variant="outline" className="flex-1">Private notes</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
function StatusIndicatorText({ status }: { status: string }) { return <span className="text-xs capitalize text-ink-muted">{status.replace(/_/g, " ")}</span>; }

// --- Public profile editor (spec §25) ---------------------------------------
export function Profile() {
  const { pushToast } = useStore();
  const [published, setPublished] = useState(true);
  const [concerns, setConcerns] = useState<string[]>(me.concerns.slice(0, 6));
  const [langs, setLangs] = useState<string[]>(me.languages);

  // Profile-completeness indicator (spec §6)
  const checks: { label: string; done: boolean }[] = [
    { label: "Photo", done: !!me.photoUrl },
    { label: "Title", done: !!me.title },
    { label: "Short bio", done: !!me.shortBio },
    { label: "Full bio", done: (me.bio?.length ?? 0) > 40 },
    { label: "Philosophy", done: !!me.philosophy },
    { label: "What to expect", done: !!me.whatToExpect },
    { label: "3+ areas of focus", done: concerns.length >= 3 },
    { label: "Language(s)", done: langs.length >= 1 },
    { label: "Pricing set", done: (me.pricing?.length ?? 0) >= 1 },
    { label: "Intro video", done: !!me.introVideo },
  ];
  const completed = checks.filter((c) => c.done).length;
  const pct = Math.round((completed / checks.length) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageTitle title="Public profile" subtitle="What clients see when they find you." actions={<Link to={`/therapists/${me.slug}`} target="_blank"><Button variant="outline"><ExternalLink className="h-4 w-4" /> Preview</Button></Link>} />
      <Card className="p-5">
        <div className="flex items-center justify-between"><p className="font-medium">Profile completeness</p><span className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">{pct}%</span></div>
        <div className="mt-2"><Progress value={pct} /></div>
        <div className="mt-3 flex flex-wrap gap-2">
          {checks.map((c) => <span key={c.label} className={cn("inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs", c.done ? "bg-success-soft text-success" : "bg-sage-100 text-ink-muted dark:bg-white/10")}>{c.done ? <CheckCircle2 className="h-3 w-3" /> : <Plus className="h-3 w-3" />}{c.label}</span>)}
        </div>
      </Card>
      <Card className="flex items-center justify-between p-4">
        <div><p className="font-medium">Profile visibility</p><p className="text-sm text-ink-muted">{published ? "Live and accepting new clients" : "Hidden from search"}</p></div>
        <Switch checked={published} onChange={setPublished} />
      </Card>
      <Card className="p-5">
        <div className="flex items-center gap-4"><Avatar src={me.photoUrl} name={me.displayName} size={72} /><div><Button size="sm" variant="outline">Change photo</Button><p className="mt-1 text-xs text-ink-muted">Clear, friendly, professional.</p></div></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Display name"><Input defaultValue={me.displayName} /></Field>
          <Field label="Professional title"><Input defaultValue={me.title} /></Field>
        </div>
        <Field label="Short bio" className="mt-4"><Input defaultValue={me.shortBio} /></Field>
        <Field label="Full bio" className="mt-4"><Textarea rows={4} defaultValue={me.bio} /></Field>
        <Field label="Philosophy" className="mt-4"><Textarea rows={3} defaultValue={me.philosophy} /></Field>
        <Field label="What to expect" className="mt-4"><Textarea rows={3} defaultValue={me.whatToExpect} /></Field>
      </Card>
      <Card className="p-5">
        <h3 className="mb-3 font-heading font-bold">Specialties & languages</h3>
        <p className="mb-2 text-sm font-medium">Areas of focus</p>
        <div className="flex flex-wrap gap-2">{CONCERNS.map((c) => <Chip key={c.id} active={concerns.includes(c.id)} onClick={() => setConcerns(concerns.includes(c.id) ? concerns.filter((x) => x !== c.id) : [...concerns, c.id])}>{c.label}</Chip>)}</div>
        <p className="mb-2 mt-4 text-sm font-medium">Languages</p>
        <div className="flex flex-wrap gap-2">{LANGUAGES.map((l) => <Chip key={l.code} active={langs.includes(l.code)} onClick={() => setLangs(langs.includes(l.code) ? langs.filter((x) => x !== l.code) : [...langs, l.code])}>{l.label}</Chip>)}</div>
      </Card>
      <Card className="flex items-center justify-between p-4">
        <div><p className="font-medium">Intro video</p><p className="text-sm text-ink-muted">A short welcome helps clients feel at ease.</p></div>
        <Button variant="outline" size="sm">Upload</Button>
      </Card>
      <div className="flex justify-end"><Button size="lg" onClick={() => pushToast({ title: "Profile updated", variant: "success" })}><Save className="h-4 w-4" /> Save changes</Button></div>
    </div>
  );
}

// --- Services & pricing (spec §25) -------------------------------------------
export function ServicesPricing() {
  const { pushToast } = useStore();
  const [pricing, setPricing] = useState(me.pricing.map((p) => ({ ...p })));
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Services & pricing" subtitle="Set what you offer and your fees (USD base)." />
      <Card className="p-5">
        <h3 className="mb-3 font-heading font-bold">Session fees</h3>
        <div className="space-y-2">
          {pricing.map((p, i) => (
            <div key={p.duration} className="grid grid-cols-[80px_1fr_1fr] items-center gap-3">
              <span className="text-sm font-medium">{p.duration} min</span>
              <Field label={i === 0 ? "Individual ($)" : undefined}><Input type="number" value={p.individualFeeUSD} onChange={(e) => setPricing(pricing.map((x, idx) => (idx === i ? { ...x, individualFeeUSD: Number(e.target.value) } : x)))} /></Field>
              <Field label={i === 0 ? "Couples ($)" : undefined}><Input type="number" value={p.couplesFeeUSD ?? ""} onChange={(e) => setPricing(pricing.map((x, idx) => (idx === i ? { ...x, couplesFeeUSD: Number(e.target.value) } : x)))} /></Field>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <div className="flex items-center justify-between"><h3 className="font-heading font-bold">Session packages</h3><Button size="sm" variant="outline"><Plus className="h-4 w-4" /> Add</Button></div>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-[color:var(--border)] p-3"><div><p className="text-sm font-medium">4-session pack</p><p className="text-xs text-ink-muted">10% off · valid 90 days</p></div><Trash2 className="h-4 w-4 text-ink-faint" /></div>
        </div>
      </Card>
      <Card className="flex items-center justify-between p-4"><div><p className="font-medium">Free intro call</p><p className="text-sm text-ink-muted">Offer a 15-minute consultation</p></div><Switch checked onChange={() => {}} /></Card>
      <div className="flex justify-end"><Button size="lg" onClick={() => pushToast({ title: "Pricing saved", variant: "success" })}><Save className="h-4 w-4" /> Save</Button></div>
    </div>
  );
}

// --- Reviews (spec §25) ------------------------------------------------------
export function Reviews() {
  const { pushToast, reviews } = useStore();
  const data = therapistReviewData(me, reviews);
  const myReviews = data.cards;
  const [filter, setFilter] = useState("all");
  const [replyFor, setReplyFor] = useState<Review | null>(null);
  const shown = filter === "all" ? myReviews : myReviews.filter((r) => Math.round(r.overall) === Number(filter));
  const avg = data.average;

  return (
    <div className="space-y-5">
      <PageTitle title="Reviews" subtitle="Feedback from your clients." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex flex-col items-center justify-center p-5"><p className="font-heading text-4xl font-bold">{avg.toFixed(1)}</p><RatingStars value={avg} /><p className="mt-1 text-xs text-ink-muted">{data.count} reviews</p></Card>
        <Card className="col-span-2 p-5">
          {([5, 4, 3, 2, 1] as const).map((n) => { const count = data.distribution[n]; const pct = (count / (data.count || 1)) * 100; return (
            <div key={n} className="flex items-center gap-2 py-1 text-sm"><span className="w-3">{n}</span><Star className="h-3.5 w-3.5 fill-warning text-warning" /><div className="h-2 flex-1 rounded-full bg-sage-100 dark:bg-white/10"><div className="h-full rounded-full bg-forest" style={{ width: `${pct}%` }} /></div><span className="w-6 text-right text-xs text-ink-muted">{count}</span></div>
          ); })}
        </Card>
      </div>
      <SegmentedControl value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "5", label: "5★" }, { value: "4", label: "4★" }, { value: "3", label: "3★" }]} />
      <div className="space-y-3">
        {shown.map((r) => (
          <Card key={r.id} className="p-4">
            <div className="flex items-center justify-between"><RatingStars value={r.overall} /><span className="text-xs text-ink-faint">{relativeTime(r.createdAt)}</span></div>
            {r.text && <p className="mt-2 text-sm">"{r.text}"</p>}
            <p className="mt-1 text-xs text-ink-muted">{r.anonymous ? "Anonymous client" : "Verified client"}</p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setReplyFor(r)}><Reply className="h-3.5 w-3.5" /> Respond</Button>
              <Button size="sm" variant="ghost" onClick={() => pushToast({ title: "Reported for moderation", variant: "info" })}><Flag className="h-3.5 w-3.5" /> Report</Button>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!replyFor} onClose={() => setReplyFor(null)} title="Respond to review" size="sm">
        <p className="text-sm text-ink-muted">Your response is public. Keep it professional and never share any client details.</p>
        <Textarea className="mt-3" rows={4} placeholder="Thank you for your feedback…" />
        <div className="mt-3 flex justify-end gap-2"><Button variant="ghost" onClick={() => setReplyFor(null)}>Cancel</Button><Button onClick={() => { setReplyFor(null); pushToast({ title: "Response posted", variant: "success" }); }}>Post response</Button></div>
      </Modal>
    </div>
  );
}

// --- Therapist messages ------------------------------------------------------
const DEMO_THREADS = [
  { id: "th1", name: "Ananya S.", msgs: [{ from: "client", text: "Hi, looking forward to our session." }, { from: "me", text: "Likewise — see you then." }] },
  { id: "th2", name: "Rahul M.", msgs: [{ from: "client", text: "Can we reschedule to next week?" }] },
  { id: "th3", name: "Priya K.", msgs: [{ from: "me", text: "Here's the exercise we discussed." }] },
];
export function Messages() {
  const [active, setActive] = useState(DEMO_THREADS[0].id);
  const [threads, setThreads] = useState(DEMO_THREADS);
  const [draft, setDraft] = useState("");
  const thread = threads.find((t) => t.id === active)!;
  return (
    <div className="space-y-4">
      <PageTitle title="Messages" subtitle="Secure messaging with your clients." />
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="p-0">
          {threads.map((t) => (
            <button key={t.id} onClick={() => setActive(t.id)} className={cn("flex w-full items-center gap-3 border-b border-[color:var(--border)] p-3 text-left", active === t.id && "bg-sage-50 dark:bg-white/5")}>
              <Avatar name={t.name} size={40} />
              <div className="min-w-0 flex-1"><p className="text-sm font-medium">{t.name}</p><p className="truncate text-xs text-ink-muted">{t.msgs[t.msgs.length - 1].text}</p></div>
            </button>
          ))}
        </Card>
        <Card className="flex max-h-[65vh] flex-col p-0">
          <div className="flex items-center gap-3 border-b border-[color:var(--border)] p-3"><Avatar name={thread.name} size={36} /><p className="text-sm font-semibold">{thread.name}</p></div>
          <div className="scroll-area flex-1 space-y-2 overflow-y-auto p-4">
            {thread.msgs.map((m, i) => <div key={i} className={cn("max-w-[75%] rounded-2xl px-3.5 py-2 text-sm", m.from === "me" ? "ml-auto bg-forest text-white" : "bg-sage-100 dark:bg-white/10")}>{m.text}</div>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { setThreads(threads.map((t) => t.id === active ? { ...t, msgs: [...t.msgs, { from: "me", text: draft }] } : t)); setDraft(""); } }} className="flex items-center gap-2 border-t border-[color:var(--border)] p-3">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message…" className="flex-1 rounded-xl border border-[color:var(--border)] bg-transparent px-3 py-2 text-sm" />
            <Button size="icon" type="submit"><Send className="h-4 w-4" /></Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
