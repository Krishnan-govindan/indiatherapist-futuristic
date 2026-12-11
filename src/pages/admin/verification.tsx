import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ShieldCheck, FileText, CheckCircle2, XCircle, AlertTriangle, Clock, ArrowLeft, Search,
  UserCheck, Gauge, FileClock, ThumbsUp, ThumbsDown, FileQuestion, Bot,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, InfoRow, CardSection, type Column } from "@/components/kit";
import { Button, Badge, Card, Tabs, StatusIndicator, Avatar, Input, Select, SegmentedControl, ConfirmDialog, Progress, EmptyState, cn } from "@/components/ui";
import { APPLICATIONS } from "@/lib/mockData";
import { CATEGORY_LABELS, countryByCode, languageLabel } from "@/lib/taxonomy";
import { relativeTime, formatDateInZone } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { TherapistApplication, VerificationStageResult } from "@/lib/types";

const STATE_TONE: Record<string, string> = {
  submitted: "info", automated_screening: "info", additional_documents_required: "warning",
  human_review_required: "warning", approved: "success", rejected: "danger", appeal_submitted: "lavender",
};

export function Applications() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const rows = APPLICATIONS.filter((a) => (state === "all" ? true : a.state === state)).filter((a) => a.displayName.toLowerCase().includes(q.toLowerCase()));

  const columns: Column<TherapistApplication>[] = [
    { key: "name", header: "Applicant", render: (a) => <div className="flex items-center gap-2"><Avatar name={a.displayName} size={32} /><div><p className="text-sm font-medium">{a.displayName}</p><p className="text-xs text-ink-muted">{CATEGORY_LABELS[a.category]}</p></div></div> },
    { key: "country", header: "Country", hideOnMobile: true, render: (a) => <span className="text-sm">{countryByCode(a.country)?.flag} {a.country}</span> },
    { key: "submitted", header: "Submitted", hideOnMobile: true, render: (a) => <span className="text-sm text-ink-muted">{relativeTime(a.submittedAt)}</span> },
    { key: "docs", header: "Docs", hideOnMobile: true, render: (a) => a.missingDocuments ? <Badge tone="warning">Missing</Badge> : <Badge tone="success">Complete</Badge> },
    { key: "state", header: "Status", render: (a) => <Badge tone={STATE_TONE[a.state] as any}>{a.state.replace(/_/g, " ")}</Badge> },
  ];

  return (
    <div className="space-y-5">
      <PageTitle title="Therapist applications" subtitle="Review and verify credentials." />
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="In queue" value={APPLICATIONS.filter((a) => a.state !== "approved" && a.state !== "rejected").length} icon={FileClock} tone="warning" />
        <StatCard label="Need docs" value={APPLICATIONS.filter((a) => a.missingDocuments).length} icon={FileQuestion} tone="lavender" />
        <StatCard label="Approved" value={APPLICATIONS.filter((a) => a.state === "approved").length} icon={CheckCircle2} tone="sage" />
        <StatCard label="Avg. review time" value="3.2d" icon={Clock} tone="forest" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-faint" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search applicants" className="pl-9" /></div>
        <Select value={state} onChange={(e) => setState(e.target.value)} className="max-w-[200px]"><option value="all">All statuses</option><option value="submitted">Submitted</option><option value="automated_screening">Automated screening</option><option value="human_review_required">Human review</option><option value="additional_documents_required">Needs documents</option><option value="approved">Approved</option><option value="rejected">Rejected</option></Select>
      </div>
      <Card className="p-0"><DataTable columns={columns} rows={rows} onRowClick={(a) => navigate(`/admin/applications/${a.id}`)} empty={<EmptyState icon={ShieldCheck} title="No applications match" />} /></Card>
    </div>
  );
}

function StageRow({ s }: { s: VerificationStageResult }) {
  const icon = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle, pending: Clock }[s.status];
  const Icon = icon;
  const tone = { pass: "text-success", warn: "text-warning", fail: "text-danger", pending: "text-ink-muted" }[s.status];
  return (
    <div className="flex items-start gap-3 border-b border-[color:var(--border)] py-3 last:border-0">
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", tone)} />
      <div className="flex-1">
        <p className="text-sm font-medium">{s.stage}</p>
        <p className="text-sm text-ink-muted">{s.detail}</p>
        {(s.extracted || s.claimed) && (
          <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
            {s.claimed && <span className="rounded bg-sage-100 px-2 py-0.5 dark:bg-white/10">Claimed: {s.claimed}</span>}
            {s.extracted && <span className="rounded bg-sage-100 px-2 py-0.5 dark:bg-white/10">Extracted: {s.extracted}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pushToast } = useStore();
  const a = APPLICATIONS.find((x) => x.id === id);
  const [action, setAction] = useState<null | "approve" | "reject" | "docs">(null);
  if (!a) return <div className="py-16 text-center text-ink-muted">Application not found.</div>;
  const v = a.verification;

  const doDecision = (reason?: string) => {
    const labels = { approve: "approved", reject: "rejected", docs: "requested more documents" } as const;
    pushToast({ title: `Application ${action ? labels[action] : "updated"}`, description: reason, variant: action === "reject" ? "warning" : "success" });
    setAction(null);
    navigate("/admin/applications");
  };

  return (
    <div className="mx-auto max-w-4xl">
      <button onClick={() => navigate("/admin/applications")} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Applications</button>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <Avatar name={a.displayName} size={64} />
              <div className="flex-1"><p className="font-heading text-lg font-bold">{a.displayName}</p><p className="text-sm text-ink-muted">{CATEGORY_LABELS[a.category]} · {countryByCode(a.country)?.name}</p></div>
              <Badge tone={STATE_TONE[a.state] as any}>{a.state.replace(/_/g, " ")}</Badge>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <InfoRow label="Specialization">{a.specialization}</InfoRow>
              <InfoRow label="Languages">{a.languages.map(languageLabel).join(", ")}</InfoRow>
              <InfoRow label="Submitted">{formatDateInZone(a.submittedAt, "Asia/Kolkata")}</InfoRow>
              <InfoRow label="Reviewer">{a.assignedReviewer ?? "Unassigned"}</InfoRow>
            </div>
          </Card>

          {v && (
            <CardSection title={<span className="flex items-center gap-2"><Bot className="h-4 w-4 text-forest" /> Automated verification</span>}>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex-1"><p className="mb-1 text-xs text-ink-muted">Confidence score</p><Progress value={v.confidence} /></div>
                <span className="font-heading text-lg font-bold">{v.confidence}%</span>
              </div>
              {v.requiresHumanReview && <div className="mb-3 rounded-lg bg-warning-soft/50 p-2.5 text-xs text-warning"><AlertTriangle className="mr-1 inline h-3.5 w-3.5" /> Flagged for human review — automated checks are advisory only.</div>}
              <div>{v.stages.map((s, i) => <StageRow key={i} s={s} />)}</div>
            </CardSection>
          )}

          <CardSection title="Qualifications & registration">
            <div className="space-y-2">
              {a.qualifications.map((q) => <div key={q.id} className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-forest" /> {q.degree}, {q.specialization} — {q.institution} ({q.graduationYear})</div>)}
              {a.registrations.map((r) => <div key={r.id} className="flex items-center gap-2 text-sm"><ShieldCheck className="h-4 w-4 text-forest" /> {r.authority} · {r.number} {r.verified ? <Badge tone="success">Verified</Badge> : <Badge tone="warning">Unverified</Badge>}</div>)}
            </div>
          </CardSection>

          <CardSection title="Documents">
            <div className="space-y-2">
              {a.documents.map((d) => (
                <div key={d.id} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-2.5">
                  <FileText className="h-5 w-5 text-forest" />
                  <div className="flex-1"><p className="text-sm font-medium capitalize">{d.type}</p><p className="text-xs text-ink-muted">{d.fileName} · {d.sizeKb} KB</p></div>
                  <StatusIndicator status={d.status} />
                  <Button size="sm" variant="ghost">View</Button>
                </div>
              ))}
            </div>
          </CardSection>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="p-5">
            <h3 className="font-heading font-bold">Decision</h3>
            <p className="mt-1 text-xs text-ink-muted">Record your decision with a reason. All actions are logged.</p>
            <div className="mt-4 space-y-2">
              <Button className="w-full" onClick={() => setAction("approve")}><ThumbsUp className="h-4 w-4" /> Approve</Button>
              <Button variant="outline" className="w-full" onClick={() => setAction("docs")}><FileQuestion className="h-4 w-4" /> Request documents</Button>
              <Button variant="danger" className="w-full" onClick={() => setAction("reject")}><ThumbsDown className="h-4 w-4" /> Reject</Button>
            </div>
            <hr className="my-4 border-[color:var(--border)]" />
            <h4 className="mb-2 text-sm font-medium">History</h4>
            <ol className="space-y-2">{a.history.map((h, i) => <li key={i} className="text-xs text-ink-muted"><span className="font-medium text-ink dark:text-sage-100">{h.event}</span> · {relativeTime(h.at)}</li>)}</ol>
          </Card>
        </div>
      </div>

      <ConfirmDialog open={!!action} onClose={() => setAction(null)} onConfirm={doDecision} title={action === "approve" ? "Approve application?" : action === "reject" ? "Reject application?" : "Request more documents?"} description={action === "approve" ? "The therapist will be able to publish their profile." : action === "reject" ? "The applicant will be notified and may appeal." : "The applicant will be asked to upload the documents you note."} reasonPrompt="Reason (recorded in audit log)" confirmLabel="Confirm" tone={action === "reject" ? "danger" : "primary"} />
    </div>
  );
}

// --- Verification pipeline overview (spec §27) -------------------------------
export function Verification() {
  const stages = [
    { stage: "Submission intake", auto: true, count: 712 },
    { stage: "Document OCR & extraction", auto: true, count: 688 },
    { stage: "Registration cross-check", auto: true, count: 640 },
    { stage: "Identity match", auto: true, count: 612 },
    { stage: "Human credential review", auto: false, count: 540 },
    { stage: "Final approval", auto: false, count: 388 },
  ];
  return (
    <div className="space-y-6">
      <PageTitle title="Verification pipeline" subtitle="How credentials move from submitted to approved." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Automated pass rate" value="76%" icon={Bot} tone="forest" />
        <StatCard label="Flagged for review" value="24%" icon={AlertTriangle} tone="warning" />
        <StatCard label="Confidence threshold" value="70%" icon={Gauge} tone="lavender" />
      </div>
      <CardSection title="Pipeline stages">
        <div className="space-y-2">
          {stages.map((s, i) => (
            <div key={s.stage} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest/10 text-sm font-bold text-forest">{i + 1}</span>
              <div className="flex-1"><p className="text-sm font-medium">{s.stage}</p><p className="text-xs text-ink-muted">{s.count} applications passed</p></div>
              <Badge tone={s.auto ? "info" : "lavender"}>{s.auto ? "Automated" : "Human"}</Badge>
            </div>
          ))}
        </div>
      </CardSection>
      <Card className="flex items-start gap-3 p-5">
        <ShieldCheck className="mt-0.5 h-5 w-5 text-forest" />
        <p className="text-sm text-ink-muted">Automated checks are advisory. A human reviewer makes every approval and rejection decision, and all actions are recorded in the audit log.</p>
      </Card>
    </div>
  );
}
