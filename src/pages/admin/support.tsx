// ============================================================================
// Unified Support Inbox — cross-portal (spec §17–20, Workflows A & B).
// Tickets live in useAdminStore so a client/therapist "Contact support" creates
// one here, and an agent reply flows back to the user's portal ticket thread.
// ============================================================================
import { useMemo, useState } from "react";
import {
  LifeBuoy, Send, Lock, UserCog, ArrowUpRight, Search, MessageSquare, Inbox,
  ShieldAlert, CheckCircle2,
} from "lucide-react";
import { PageTitle } from "@/components/kit";
import { Button, Badge, Card, Select, Avatar, EmptyState, cn } from "@/components/ui";
import { StatusBadge, PriorityBadge, SlaPill, SimulatedPill, DetailDrawer, Toolbar } from "@/components/admin/ui";
import { useAdminStore } from "@/lib/adminStore";
import { agentNames } from "@/lib/adminData";
import { relativeTime } from "@/lib/utils";
import type { AdminTicket, TicketStatus } from "@/lib/adminTypes";

const QUEUES = ["all", "client", "therapist", "finance", "technical", "verification"] as const;
const STATUSES: TicketStatus[] = ["new", "open", "assigned", "in_progress", "awaiting_client", "awaiting_therapist", "awaiting_finance", "escalated", "resolved", "closed"];

function TicketRow({ t, active, onClick }: { t: AdminTicket; active: boolean; onClick: () => void }) {
  const lastMsg = t.messages[t.messages.length - 1];
  return (
    <button onClick={onClick} className={cn("w-full border-b border-[color:var(--border)] p-3 text-left transition-colors last:border-0", active ? "bg-sage-50 dark:bg-white/5" : "hover:bg-sage-50/60 dark:hover:bg-white/5")}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-ink-faint">{t.id}</span>
        <PriorityBadge priority={t.priority} />
      </div>
      <p className="mt-1 truncate text-sm font-medium">{t.subject}</p>
      <p className="truncate text-xs text-ink-muted">{t.requesterName} · {t.requester}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <StatusBadge status={t.status} />
        <span className="text-[11px] text-ink-faint">{lastMsg ? relativeTime(lastMsg.at) : relativeTime(t.createdAt)}</span>
      </div>
    </button>
  );
}

function TicketDetail({ ticket }: { ticket: AdminTicket }) {
  const admin = useAdminStore();
  const [reply, setReply] = useState("");
  const [internal, setInternal] = useState(false);

  const send = () => {
    if (!reply.trim()) return;
    admin.replyTicket(ticket.id, reply.trim(), internal);
    setReply("");
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-[color:var(--border)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-ink-faint">{ticket.id}</span>
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
          <Badge tone="neutral">{ticket.queue} queue</Badge>
          <SlaPill dueAt={ticket.slaDueAt} />
        </div>
        <h3 className="mt-2 font-heading text-lg font-bold">{ticket.subject}</h3>
        <p className="text-sm text-ink-muted">{ticket.category}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
          <span className="flex items-center gap-1.5"><Avatar name={ticket.requesterName} size={18} /> {ticket.requesterName} · {ticket.requester}</span>
          {ticket.assignedTo && <span className="flex items-center gap-1"><UserCog className="h-3.5 w-3.5" /> {ticket.assignedTo}</span>}
          {ticket.relatedPaymentId && <span>Payment {ticket.relatedPaymentId}</span>}
          {ticket.relatedAppointmentId && <span>Appt {ticket.relatedAppointmentId}</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[color:var(--border)] p-3">
        <Select value={ticket.assignedTo ?? ""} onChange={(e) => admin.assignTicket(ticket.id, e.target.value)} className="h-8 w-40 text-xs">
          <option value="">Unassigned</option>
          {agentNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
        <Select value={ticket.status} onChange={(e) => admin.setTicketStatus(ticket.id, e.target.value as TicketStatus)} className="h-8 w-36 text-xs">
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </Select>
        <Select value={ticket.priority} onChange={(e) => admin.setTicketPriority(ticket.id, e.target.value as any)} className="h-8 w-28 text-xs">
          {["low", "normal", "high", "urgent", "critical"].map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
        <Select value="" onChange={(e) => e.target.value && admin.escalateTicket(ticket.id, e.target.value as any)} className="h-8 w-40 text-xs">
          <option value="">Escalate to…</option>
          {["finance", "technical", "verification", "safety"].map((q) => <option key={q} value={q}>{q}</option>)}
        </Select>
        {ticket.status !== "resolved" && <Button size="sm" variant="outline" onClick={() => admin.setTicketStatus(ticket.id, "resolved")}><CheckCircle2 className="h-3.5 w-3.5" /> Resolve</Button>}
      </div>

      {/* Thread */}
      <div className="scroll-area flex-1 space-y-3 overflow-y-auto p-4">
        {ticket.messages.map((m) => {
          const fromUser = m.authorRole === "client" || m.authorRole === "therapist";
          return (
            <div key={m.id} className={cn("max-w-[85%] rounded-2xl p-3 text-sm", m.internal ? "border border-warning/40 bg-warning/5" : fromUser ? "bg-sage-50 dark:bg-white/5" : "ml-auto bg-forest text-white")}>
              <div className={cn("mb-1 flex items-center gap-1.5 text-[11px]", m.internal ? "text-warning" : fromUser ? "text-ink-faint" : "text-white/70")}>
                {m.internal && <Lock className="h-3 w-3" />}
                <span className="font-medium">{m.author}</span>
                <span>· {relativeTime(m.at)}</span>
                {m.internal && <span>· internal note</span>}
              </div>
              {m.text}
            </div>
          );
        })}
        {ticket.status === "resolved" && (
          <div className="flex items-center justify-center gap-2 py-2 text-xs text-success"><CheckCircle2 className="h-4 w-4" /> Resolved{ticket.satisfaction ? ` · rated ${ticket.satisfaction}/5` : ""}</div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-[color:var(--border)] p-3">
        <div className="mb-2 flex items-center gap-2 text-xs">
          <button onClick={() => setInternal(false)} className={cn("rounded-md px-2 py-1 font-medium", !internal ? "bg-forest text-white" : "text-ink-muted")}>Reply to user</button>
          <button onClick={() => setInternal(true)} className={cn("flex items-center gap-1 rounded-md px-2 py-1 font-medium", internal ? "bg-warning/80 text-white" : "text-ink-muted")}><Lock className="h-3 w-3" /> Internal note</button>
        </div>
        <textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={internal ? "Add an internal note (not shown to the user)…" : "Type a reply — this is shown in the user's portal ticket…"} className="w-full rounded-xl border border-[color:var(--border)] bg-transparent p-3 text-sm" />
        <div className="mt-2 flex justify-end">
          <Button size="sm" onClick={send} disabled={!reply.trim()}><Send className="h-3.5 w-3.5" /> {internal ? "Add note" : "Send reply"}</Button>
        </div>
        {!internal && <p className="mt-1.5 flex items-center gap-1 text-[11px] text-ink-faint"><ShieldAlert className="h-3 w-3" /> Agents never see confidential clinical notes or session content.</p>}
      </div>
    </div>
  );
}

export function Support() {
  const tickets = useAdminStore((s) => s.tickets);
  const [queue, setQueue] = useState<string>("all");
  const [status, setStatus] = useState<string>("open-ish");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);

  const filtered = useMemo(() => tickets.filter((t) => {
    if (queue !== "all" && t.queue !== queue) return false;
    if (status === "open-ish" && (t.status === "resolved" || t.status === "closed")) return false;
    if (status === "resolved" && t.status !== "resolved" && t.status !== "closed") return false;
    if (q && !(`${t.id} ${t.subject} ${t.requesterName} ${t.category}`.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }), [tickets, queue, status, q]);

  const selected = tickets.find((t) => t.id === selectedId) ?? null;
  const open = (id: string) => { setSelectedId(id); setDrawer(true); };

  const counts = {
    open: tickets.filter((t) => t.status !== "resolved" && t.status !== "closed").length,
    unassigned: tickets.filter((t) => !t.assignedTo && t.status !== "resolved").length,
    escalated: tickets.filter((t) => t.status === "escalated").length,
  };

  return (
    <div>
      <PageTitle title="Unified Support Inbox" subtitle="Client and therapist requests in one place — cross-portal." actions={<SimulatedPill />} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card className="p-3"><p className="font-heading text-xl font-bold">{counts.open}</p><p className="text-xs text-ink-muted">Open</p></Card>
        <Card className="p-3"><p className="font-heading text-xl font-bold">{counts.unassigned}</p><p className="text-xs text-ink-muted">Unassigned</p></Card>
        <Card className="p-3"><p className="font-heading text-xl font-bold">{counts.escalated}</p><p className="text-xs text-ink-muted">Escalated</p></Card>
      </div>

      <Toolbar right={<div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-ink-faint" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickets…" className="w-48 rounded-lg border border-[color:var(--border)] bg-transparent py-2 pl-8 pr-2 text-sm" /></div>}>
        <Select value={queue} onChange={(e) => setQueue(e.target.value)} className="h-9 w-36 text-sm">{QUEUES.map((qq) => <option key={qq} value={qq}>{qq === "all" ? "All queues" : qq}</option>)}</Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 w-32 text-sm"><option value="open-ish">Open</option><option value="resolved">Resolved</option><option value="any">Any status</option></Select>
      </Toolbar>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* List */}
        <Card className="scroll-area max-h-[70vh] overflow-y-auto p-0 lg:col-span-1">
          {filtered.length === 0 ? <div className="p-8"><EmptyState icon={Inbox} title="No tickets" description="Nothing matches these filters." /></div> : filtered.map((t) => (
            <TicketRow key={t.id} t={t} active={t.id === selectedId} onClick={() => open(t.id)} />
          ))}
        </Card>
        {/* Detail (desktop) */}
        <Card className="hidden max-h-[70vh] overflow-hidden p-0 lg:col-span-2 lg:block">
          {selected ? <TicketDetail ticket={selected} /> : <div className="flex h-full items-center justify-center p-10"><EmptyState icon={MessageSquare} title="Select a ticket" description="Choose a request on the left to view the conversation and respond." /></div>}
        </Card>
      </div>

      {/* Detail (mobile drawer) */}
      <div className="lg:hidden">
        <DetailDrawer open={drawer && !!selected} onClose={() => setDrawer(false)} title={selected?.id ?? "Ticket"}>
          {selected && <TicketDetail ticket={selected} />}
        </DetailDrawer>
      </div>
    </div>
  );
}
