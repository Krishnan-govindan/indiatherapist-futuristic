// ============================================================================
// India Therapist 2.0 — Reusable admin components (Phase 1.2, spec §56)
// Built on the existing design system (ui.tsx / kit.tsx). No new styling system.
// ============================================================================
import { useState, type ReactNode, type ElementType } from "react";
import { Link } from "react-router-dom";
import { X, Download, Filter as FilterIcon, ChevronRight, Clock, ShieldAlert } from "lucide-react";
import { Badge, Button, Card, EmptyState, cn } from "@/components/ui";
import { useStore } from "@/lib/store";

type Tone = "neutral" | "forest" | "sage" | "lavender" | "success" | "warning" | "danger" | "info";

// Map any admin status string → a tone.
const STATUS_TONE: Record<string, Tone> = {
  // generic
  active: "success", operational: "success", verified: "success", published: "success", paid: "success", completed: "success", resolved: "success", approved: "success", matched: "success", delivered: "success", won: "success", sent: "info", success: "success",
  pending: "warning", processing: "info", scheduled: "info", open: "info", new: "info", assigned: "info", in_progress: "info", investigating: "warning", under_review: "warning", review: "warning", draft: "neutral", queued: "neutral", monitoring: "info", mitigating: "warning", identified: "warning", detected: "warning", degraded: "warning", maintenance: "info",
  failed: "danger", rejected: "danger", removed: "danger", suspended: "danger", escalated: "danger", major_outage: "danger", partial_outage: "warning", critical: "danger", lost: "danger", bounced: "danger", on_hold: "warning", cancelled: "neutral", closed: "neutral", not_connected: "neutral", not_reviewed: "neutral", unresolved: "danger", disputed: "danger",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = STATUS_TONE[status] ?? "neutral";
  const dot: Record<Tone, string> = {
    neutral: "bg-ink-faint", forest: "bg-forest", sage: "bg-sage-400", lavender: "bg-lavender-300",
    success: "bg-success", warning: "bg-warning", danger: "bg-danger", info: "bg-info",
  };
  return <Badge tone={tone}><span className={cn("h-1.5 w-1.5 rounded-full", dot[tone])} />{label ?? status.replace(/_/g, " ")}</Badge>;
}

const PRIORITY_TONE: Record<string, Tone> = { low: "neutral", normal: "info", high: "warning", urgent: "danger", critical: "danger", medium: "info" };
export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge tone={PRIORITY_TONE[priority] ?? "neutral"}>{priority === "critical" || priority === "urgent" ? <ShieldAlert className="h-3 w-3" /> : null}{priority}</Badge>;
}

export function AdminMetricCard({ label, value, sub, tone = "neutral", to, icon: Icon }: { label: string; value: ReactNode; sub?: ReactNode; tone?: Tone; to?: string; icon?: ElementType }) {
  const body = (
    <Card className={cn("p-4 transition-shadow", to && "cursor-pointer hover:shadow-soft")}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="mt-1 font-heading text-2xl font-bold tabular-nums">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-ink-faint">{sub}</p>}
        </div>
        {Icon && <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", tone === "danger" ? "bg-danger/10 text-danger" : tone === "warning" ? "bg-warning/15 text-warning" : tone === "success" ? "bg-success/10 text-success" : "bg-sage-100 text-forest dark:bg-white/10")}><Icon className="h-4.5 w-4.5" /></span>}
      </div>
      {to && <div className="mt-2 flex items-center gap-0.5 text-xs font-medium text-forest">Manage <ChevronRight className="h-3 w-3" /></div>}
    </Card>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export function SimulatedPill({ children = "Simulated" }: { children?: ReactNode }) {
  return <Badge tone="lavender"><span className="h-1.5 w-1.5 rounded-full bg-lavender-300" />{children}</Badge>;
}

export function SlaPill({ dueAt }: { dueAt?: string }) {
  if (!dueAt) return null;
  const ms = new Date(dueAt).getTime() - Date.now();
  const overdue = ms < 0;
  const hrs = Math.round(Math.abs(ms) / 3600_000);
  return (
    <Badge tone={overdue ? "danger" : hrs <= 2 ? "warning" : "neutral"}>
      <Clock className="h-3 w-3" />{overdue ? `Overdue ${hrs}h` : hrs < 1 ? "Due soon" : `Due in ${hrs}h`}
    </Badge>
  );
}

export function Toolbar({ children, right }: { children?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <FilterIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-ink-faint" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-56 rounded-lg border border-[color:var(--border)] bg-transparent py-2 pl-8 pr-2 text-sm" />
    </div>
  );
}

export function ExportMenu({ label = "Export CSV" }: { label?: string }) {
  const pushToast = useStore((s) => s.pushToast);
  return <Button size="sm" variant="outline" onClick={() => pushToast({ title: "Export prepared (simulated fictional data)", variant: "success" })}><Download className="h-3.5 w-3.5" /> {label}</Button>;
}

export function DetailDrawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="scroll-area absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-[color:var(--surface)] shadow-lift">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[color:var(--border)] bg-[color:var(--surface)] px-5 py-3.5">
          <h3 className="font-heading text-lg font-bold">{title}</h3>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 p-5">{children}</div>
        {footer && <div className="sticky bottom-0 border-t border-[color:var(--border)] bg-[color:var(--surface)] p-4">{footer}</div>}
      </div>
    </div>
  );
}

export function RecordTimeline({ items }: { items: { at: string; event: string; by?: string }[] }) {
  return (
    <ol className="relative ml-2 space-y-4 border-l border-[color:var(--border)] pl-5">
      {items.map((it, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full bg-forest" />
          <p className="text-sm font-medium">{it.event}</p>
          <p className="text-xs text-ink-faint">{new Date(it.at).toLocaleString()}{it.by ? ` · ${it.by}` : ""}</p>
        </li>
      ))}
    </ol>
  );
}

export function KeyVal({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[color:var(--border)] py-2 last:border-0">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="text-right text-sm font-medium">{children}</span>
    </div>
  );
}

export function RestrictedNote({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm text-ink-soft">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
      <div>{children}</div>
    </div>
  );
}

export function AdminEmpty({ icon, title, description }: { icon?: ElementType; title: string; description?: string }) {
  return <Card className="p-10"><EmptyState icon={icon} title={title} description={description} /></Card>;
}
