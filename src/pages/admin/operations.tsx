import { useState } from "react";
import {
  CalendarDays, Star, Flag, LifeBuoy, Search, Check, X, AlertTriangle, Lock, Eye,
  MessageSquare, ShieldAlert, Clock,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, InfoRow, CardSection, type Column } from "@/components/kit";
import { Button, Badge, Card, Avatar, Input, Select, Tabs, StatusIndicator, EmptyState, ConfirmDialog, Modal, SegmentedControl, RatingStars, cn } from "@/components/ui";
import { SUPPORT_TICKETS, SAFETY_REPORTS, getTherapist, CLIENTS } from "@/lib/mockData";
import { formatDateInZone, formatTimeInZone, relativeTime, tzAbbrev } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { Appointment, Review, SupportTicket } from "@/lib/types";

const getClient = (id: string) => CLIENTS.find((c) => c.id === id);

export function Appointments() {
  const { appointments, timezone } = useStore(); // shared source of truth (spec §19)
  const [tab, setTab] = useState("all");
  const rows = appointments.filter((a) => (tab === "all" ? true : a.status === tab)).sort((a, b) => +new Date(b.startISO) - +new Date(a.startISO));
  const columns: Column<Appointment>[] = [
    { key: "client", header: "Client", render: (a) => <span className="text-sm">{getClient(a.clientId)?.displayName ?? "Client"}</span> },
    { key: "therapist", header: "Therapist", hideOnMobile: true, render: (a) => <span className="text-sm">{getTherapist(a.therapistId)?.displayName ?? "—"}</span> },
    { key: "when", header: "When", hideOnMobile: true, render: (a) => <span className="text-sm text-ink-muted">{formatDateInZone(a.startISO, timezone)}, {formatTimeInZone(a.startISO, timezone)} {tzAbbrev(timezone)}</span> },
    { key: "payment", header: "Payment", hideOnMobile: true, render: (a) => <StatusIndicator status={a.paymentStatus} /> },
    { key: "status", header: "Status", render: (a) => <StatusIndicator status={a.status} /> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Appointments" subtitle="All sessions across the marketplace." />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "all", label: "All" }, { value: "upcoming", label: "Upcoming" }, { value: "completed", label: "Completed" }, { value: "cancelled", label: "Cancelled" }]} />
      <Card className="p-0"><DataTable columns={columns} rows={rows} empty={<EmptyState icon={CalendarDays} title="No appointments" />} /></Card>
    </div>
  );
}

// --- Review moderation (spec §27) --------------------------------------------
export function Reviews() {
  const { reviews, moderateReview } = useStore();
  const [tab, setTab] = useState("queue");
  const [preview, setPreview] = useState<Review | null>(null);
  const queue = reviews.filter((r) => r.state === "pending_moderation" || r.flagged);
  const published = reviews.filter((r) => r.state === "published");
  const rows = tab === "queue" ? queue : published;

  return (
    <div className="space-y-5">
      <PageTitle title="Review moderation" subtitle="Keep reviews helpful, safe and free of private details." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="In queue" value={queue.length} icon={Clock} tone="warning" />
        <StatCard label="Published" value={published.length} icon={Check} tone="sage" />
        <StatCard label="Flagged" value={reviews.filter((r) => r.flagged).length} icon={Flag} tone="lavender" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "queue", label: "Moderation queue", count: queue.length }, { value: "published", label: "Published" }]} />
      <div className="space-y-3">
        {rows.length === 0 ? <EmptyState icon={Star} title="Nothing to moderate" description="New reviews awaiting moderation appear here." /> : rows.map((r) => (
          <Card key={r.id} className="p-4">
            <div className="flex items-start justify-between">
              <div><div className="flex items-center gap-2"><RatingStars value={r.overall} />{r.flagged && <Badge tone="danger"><Flag className="h-3 w-3" /> Flagged</Badge>}</div><p className="mt-1 text-xs text-ink-muted">For {getTherapist(r.therapistId)?.displayName} · {relativeTime(r.createdAt)}</p></div>
            </div>
            {r.text && <p className="mt-2 text-sm">"{r.text}"</p>}
            {tab === "queue" ? (
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => moderateReview(r.id, "publish")}><Check className="h-3.5 w-3.5" /> Approve</Button>
                <Button size="sm" variant="outline" onClick={() => setPreview(r)}><Eye className="h-3.5 w-3.5" /> Details</Button>
                <Button size="sm" variant="danger" onClick={() => moderateReview(r.id, "reject")}><X className="h-3.5 w-3.5" /> Reject</Button>
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setPreview(r)}><Eye className="h-3.5 w-3.5" /> Details</Button>
                <Button size="sm" variant="danger" onClick={() => moderateReview(r.id, "remove")}><X className="h-3.5 w-3.5" /> Remove</Button>
              </div>
            )}
          </Card>
        ))}
      </div>
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Review details" size="sm">
        {preview && <div className="space-y-2 text-sm"><RatingStars value={preview.overall} /><InfoRow label="Communication">{preview.communication}/5</InfoRow><InfoRow label="Professionalism">{preview.professionalism}/5</InfoRow><InfoRow label="Comfort">{preview.comfort}/5</InfoRow><InfoRow label="Anonymous">{preview.anonymous ? "Yes" : "No"}</InfoRow>{preview.text && <p className="rounded-lg bg-sage-50 p-2.5 dark:bg-white/5">"{preview.text}"</p>}</div>}
      </Modal>
    </div>
  );
}

// --- Complaints & safety (spec §27) ------------------------------------------
export function Complaints() {
  return (
    <div className="space-y-5">
      <PageTitle title="Complaints & safety" subtitle="Sensitive reports, handled with care." />
      <Card className="flex items-start gap-3 border-danger/30 bg-danger-soft/30 p-4">
        <Lock className="mt-0.5 h-5 w-5 text-danger" />
        <p className="text-sm text-ink-soft dark:text-sage-100">These reports are restricted. Access is limited, every action is logged, and sensitive details are shown only to authorized staff on a need-to-know basis.</p>
      </Card>
      <div className="space-y-3">
        {SAFETY_REPORTS.map((s) => (
          <Card key={s.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-danger" /><Badge tone="danger" >{s.type}</Badge></div>
              <StatusIndicator status={s.status} />
            </div>
            <p className="mt-2 text-sm">{s.summary}</p>
            <p className="mt-1 text-xs text-ink-faint">{relativeTime(s.createdAt)} · Restricted</p>
            <div className="mt-3 flex gap-2"><Button size="sm" variant="outline">Open case</Button><Button size="sm" variant="ghost">Escalate</Button></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// --- Support (spec §30) ------------------------------------------------------
const PRIORITY_TONE: Record<string, string> = { urgent: "danger", high: "warning", medium: "info", low: "neutral" };
export function Support() {
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const columns: Column<SupportTicket>[] = [
    { key: "subject", header: "Subject", render: (t) => <div><p className="text-sm font-medium">{t.subject}</p><p className="text-xs text-ink-muted capitalize">{t.category} · {t.requesterRole}</p></div> },
    { key: "priority", header: "Priority", render: (t) => <Badge tone={PRIORITY_TONE[t.priority] as any}>{t.priority}</Badge> },
    { key: "created", header: "Created", hideOnMobile: true, render: (t) => <span className="text-sm text-ink-muted">{relativeTime(t.createdAt)}</span> },
    { key: "status", header: "Status", render: (t) => <StatusIndicator status={t.status} /> },
  ];
  return (
    <div className="space-y-5">
      <PageTitle title="Support tickets" subtitle="Help clients and therapists quickly." />
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Open" value={SUPPORT_TICKETS.filter((t) => t.status === "open").length} icon={LifeBuoy} tone="forest" />
        <StatCard label="In progress" value={SUPPORT_TICKETS.filter((t) => t.status === "in_progress").length} icon={Clock} tone="sage" />
        <StatCard label="Escalated" value={SUPPORT_TICKETS.filter((t) => t.status === "escalated").length} icon={AlertTriangle} tone="warning" />
        <StatCard label="Resolved" value={SUPPORT_TICKETS.filter((t) => t.status === "resolved").length} icon={Check} tone="lavender" />
      </div>
      <Card className="p-0"><DataTable columns={columns} rows={SUPPORT_TICKETS} onRowClick={setTicket} empty={<EmptyState icon={LifeBuoy} title="No tickets" />} /></Card>
      <Modal open={!!ticket} onClose={() => setTicket(null)} title={ticket?.subject} size="md">
        {ticket && (
          <div className="space-y-4">
            <div className="flex items-center gap-2"><Badge tone={PRIORITY_TONE[ticket.priority] as any}>{ticket.priority}</Badge><StatusIndicator status={ticket.status} /><span className="text-xs text-ink-muted capitalize">{ticket.category}</span></div>
            <div className="space-y-2">{ticket.messages.map((msg, i) => <div key={i} className="rounded-xl border border-[color:var(--border)] p-3"><p className="text-xs font-medium text-ink-muted">{msg.from}</p><p className="text-sm">{msg.text}</p></div>)}</div>
            <div><textarea rows={3} className="w-full rounded-xl border border-[color:var(--border)] bg-transparent p-3 text-sm" placeholder="Type a reply…" /></div>
            <div className="flex justify-end gap-2"><Button variant="outline">Assign to me</Button><Button><MessageSquare className="h-4 w-4" /> Reply</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
