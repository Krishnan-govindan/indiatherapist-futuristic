// ============================================================================
// Stage E — Communications (spec §30–33). All simulated: no real email/SMS/
// WhatsApp/push is ever sent. Events & templates live in useAdminStore.
// ============================================================================
import { useMemo, useState } from "react";
import { Mail, MessageSquare, Smartphone, ScrollText, AlertTriangle, Send, RotateCcw, Eye, FileEdit, Check } from "lucide-react";
import { PageTitle, StatCard, DataTable, type Column } from "@/components/kit";
import { Button, Badge, Card, Select, Modal, EmptyState, Field, Input, Textarea } from "@/components/ui";
import { StatusBadge, SimulatedPill, Toolbar, ExportMenu } from "@/components/admin/ui";
import { useAdminStore } from "@/lib/adminStore";
import { relativeTime } from "@/lib/utils";
import type { CommunicationEvent, CommunicationTemplate, CommChannel } from "@/lib/adminTypes";

function EventsTable({ channels, title, subtitle }: { channels: CommChannel[]; title: string; subtitle: string }) {
  const admin = useAdminStore();
  const rows = admin.commEvents.filter((e) => channels.includes(e.channel));
  const cols: Column<CommunicationEvent>[] = [
    { key: "subject", header: "Message", render: (e) => <div><p className="text-sm font-medium">{e.subject}</p><p className="text-xs text-ink-faint">to {e.recipient} · {e.recipientType}</p></div> },
    { key: "channel", header: "Channel", hideOnMobile: true, render: (e) => <Badge tone="neutral">{e.channel}</Badge> },
    { key: "status", header: "Status", render: (e) => <StatusBadge status={e.status} /> },
    { key: "when", header: "When", hideOnMobile: true, render: (e) => <span className="text-sm text-ink-muted">{relativeTime(e.createdAt)}</span> },
    { key: "act", header: "", render: (e) => (e.status === "failed" || e.status === "bounced") ? <Button size="sm" variant="outline" onClick={() => admin.retryComm(e.id)}><RotateCcw className="h-3.5 w-3.5" /> Retry</Button> : null },
  ];
  const delivered = rows.filter((e) => e.status === "delivered").length;
  const failed = rows.filter((e) => e.status === "failed" || e.status === "bounced").length;
  return (
    <div>
      <PageTitle title={title} subtitle={subtitle} actions={<><SimulatedPill /><ExportMenu /></>} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Sent" value={rows.length} icon={Send} tone="forest" />
        <StatCard label="Delivered" value={delivered} icon={Check} tone="sage" />
        <StatCard label="Failed / bounced" value={failed} icon={AlertTriangle} tone="warning" />
      </div>
      <DataTable columns={cols} rows={rows} empty={<Card className="p-10"><EmptyState icon={Mail} title="No messages" /></Card>} />
    </div>
  );
}

export function EmailCenter() { return <EventsTable channels={["email"]} title="Email Center" subtitle="Transactional email activity — simulated, no real delivery." />; }
export function SmsWhatsApp() { return <EventsTable channels={["sms", "whatsapp"]} title="SMS & WhatsApp" subtitle="SMS/WhatsApp activity — simulated, no real delivery." />; }
export function PushInApp() { return <EventsTable channels={["push", "in_app"]} title="Push & In-App Notifications" subtitle="Push and in-app delivery — simulated." />; }
export function CommunicationLogs() { return <EventsTable channels={["email", "sms", "whatsapp", "push", "in_app"]} title="Communication Logs" subtitle="Unified log across every channel." />; }

export function DeliveryFailures() {
  const admin = useAdminStore();
  const rows = admin.commEvents.filter((e) => e.status === "failed" || e.status === "bounced");
  const cols: Column<CommunicationEvent>[] = [
    { key: "subject", header: "Message", render: (e) => <div><p className="text-sm font-medium">{e.subject}</p><p className="text-xs text-ink-faint">to {e.recipient} · {e.channel}</p></div> },
    { key: "reason", header: "Reason", render: (e) => <span className="text-sm text-danger">{e.failureReason}</span> },
    { key: "retries", header: "Retries", hideOnMobile: true, render: (e) => <span className="text-sm">{e.retries}</span> },
    { key: "act", header: "", render: (e) => <Button size="sm" variant="outline" onClick={() => admin.retryComm(e.id)}><RotateCcw className="h-3.5 w-3.5" /> Retry</Button> },
  ];
  return (
    <div>
      <PageTitle title="Delivery Failures" subtitle="Failed and bounced communications, with retry (simulated)." actions={<SimulatedPill />} />
      <DataTable columns={cols} rows={rows} empty={<Card className="p-10"><EmptyState icon={Check} title="No delivery failures" description="All simulated communications delivered." /></Card>} />
    </div>
  );
}

export function EmailTemplates() {
  const admin = useAdminStore();
  const [preview, setPreview] = useState<CommunicationTemplate | null>(null);
  const [edit, setEdit] = useState<CommunicationTemplate | null>(null);
  const cols: Column<CommunicationTemplate>[] = [
    { key: "name", header: "Template", render: (t) => <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-ink-faint">{t.channel} · {t.category}</p></div> },
    { key: "vars", header: "Variables", hideOnMobile: true, render: (t) => <span className="text-xs text-ink-muted">{t.variables.length} tokens</span> },
    { key: "state", header: "State", render: (t) => <StatusBadge status={t.state} /> },
    { key: "act", header: "", render: (t) => <div className="flex gap-1.5"><Button size="sm" variant="ghost" onClick={() => setPreview(t)}><Eye className="h-3.5 w-3.5" /></Button><Button size="sm" variant="outline" onClick={() => setEdit(t)}><FileEdit className="h-3.5 w-3.5" /></Button></div> },
  ];
  return (
    <div>
      <PageTitle title="Email Templates" subtitle="Transactional templates with variable tokens like {{client_first_name}}." actions={<SimulatedPill />} />
      <DataTable columns={cols} rows={admin.commTemplates} empty={<Card className="p-10"><EmptyState icon={Mail} title="No templates" /></Card>} />

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.name} size="md">
        {preview && <div className="space-y-3"><div className="rounded-xl border border-[color:var(--border)] p-4"><p className="text-xs text-ink-faint">Subject</p><p className="font-medium">{preview.subject}</p><div className="my-2 border-t border-[color:var(--border)]" /><p className="whitespace-pre-wrap text-sm">{preview.body}</p></div><div className="flex flex-wrap gap-1.5">{preview.variables.map((v) => <Badge key={v} tone="lavender">{`{{${v}}}`}</Badge>)}</div></div>}
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={`Edit — ${edit?.name ?? ""}`} size="md">
        {edit && <TemplateEditor template={edit} onSave={(t) => { admin.saveTemplate(t); setEdit(null); }} />}
      </Modal>
    </div>
  );
}

function TemplateEditor({ template, onSave }: { template: CommunicationTemplate; onSave: (t: CommunicationTemplate) => void }) {
  const [subject, setSubject] = useState(template.subject);
  const [body, setBody] = useState(template.body);
  const [state, setState] = useState(template.state);
  return (
    <div className="space-y-3">
      <Field label="Subject"><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
      <Field label="Body"><Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[140px]" /></Field>
      <Field label="State"><Select value={state} onChange={(e) => setState(e.target.value as any)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></Select></Field>
      <div className="flex justify-end"><Button onClick={() => onSave({ ...template, subject, body, state })}>Save template</Button></div>
    </div>
  );
}
