import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowLeft, CheckCircle2, Clock, FileCheck2, ShieldCheck, Sparkles,
  AlertTriangle, Upload, RefreshCw, Award, Hourglass, XCircle, FileText,
} from "lucide-react";
import { Logo } from "@/components/common";
import { Button, Badge, Card, Field, Input, Textarea, Select, Chip, StepProgress, RadioGroup, Progress, StatusIndicator, cn } from "@/components/ui";
import { PasswordInput, ConsentCheckbox, DocumentUpload, type MockDoc } from "@/components/formkit";
import { useStore } from "@/lib/store";
import { CATEGORY_LABELS, CONCERNS, LANGUAGES, APPROACHES, CLIENT_POPULATIONS, REGISTRATION_AUTHORITIES, COUNTRIES } from "@/lib/taxonomy";
import { DEMO_THERAPIST } from "@/lib/mockData";

const REG_STEPS = ["Account", "Credentials", "Expertise", "Documents", "Review"];

export function Register() {
  const navigate = useNavigate();
  const { setRole, pushToast } = useStore();
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState("clinical_psychologist");
  const [concerns, setConcerns] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["en"]);
  const [docs, setDocs] = useState<MockDoc[]>([]);
  const [consent, setConsent] = useState({ accuracy: false, terms: false, bg: false });

  const toggle = (list: string[], set: (v: string[]) => void, val: string) => set(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  const next = () => setStep((s) => Math.min(s + 1, 4));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="flex min-h-screen flex-col bg-[color:var(--page)]">
      <header className="flex h-16 items-center justify-between border-b border-[color:var(--border)] px-5">
        <Logo />
        <Link to="/login" className="text-sm text-ink-muted hover:text-ink">Already applied? Sign in</Link>
      </header>
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Badge tone="lavender"><Sparkles className="h-3.5 w-3.5" /> Join as a therapist</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold">Build your practice with India Therapist</h1>
        <p className="mt-2 text-ink-muted">Reach clients across India and the diaspora. We'll verify your credentials to keep the community safe — most applications are reviewed within 3–5 business days.</p>

        <div className="my-7"><StepProgress steps={REG_STEPS} current={step} /></div>

        <Card className="p-6">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-heading text-lg font-bold">Your account</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" required><Input placeholder="Dr. Your Name" /></Field>
                <Field label="Professional email" required><Input type="email" placeholder="you@clinic.com" /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Country of practice" required><Select>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}</Select></Field>
                <Field label="Mobile" required><Input placeholder="+91 …" /></Field>
              </div>
              <Field label="Password" required><PasswordInput value="" onChange={() => {}} showStrength /></Field>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-heading text-lg font-bold">Professional category</h2>
              <p className="text-sm text-ink-muted">This determines what you're able to offer and the credentials we'll verify.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <button key={k} onClick={() => setCat(k)} className={cn("rounded-xl border p-4 text-left", cat === k ? "border-forest bg-sage-50 dark:bg-forest/10" : "border-[color:var(--border)] hover:border-forest/40")}>
                    <p className="font-medium">{label}</p>
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Registration authority"><Select>{REGISTRATION_AUTHORITIES.map((a) => <option key={a}>{a}</option>)}</Select></Field>
                <Field label="Registration number" hint="Masked in public views"><Input placeholder="e.g. A-12345" /></Field>
              </div>
              <Field label="Years of experience"><Input type="number" placeholder="8" /></Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-bold">Your expertise</h2>
              <div><p className="mb-2 text-sm font-medium">Areas you support</p><div className="flex flex-wrap gap-2">{CONCERNS.map((c) => <Chip key={c.id} active={concerns.includes(c.id)} onClick={() => toggle(concerns, setConcerns, c.id)}>{c.label}</Chip>)}</div></div>
              <div><p className="mb-2 text-sm font-medium">Languages you offer sessions in</p><div className="flex flex-wrap gap-2">{LANGUAGES.map((l) => <Chip key={l.code} active={languages.includes(l.code)} onClick={() => toggle(languages, setLanguages, l.code)}>{l.label}</Chip>)}</div></div>
              <div><p className="mb-2 text-sm font-medium">Therapeutic approaches</p><div className="flex flex-wrap gap-2">{APPROACHES.slice(0, 10).map((a) => <Chip key={a}>{a}</Chip>)}</div></div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-heading text-lg font-bold">Upload documents</h2>
              <p className="text-sm text-ink-muted">We'll verify these privately. They're never shown publicly.</p>
              <DocumentUpload label="Credential documents" hint="PDF, JPG or PNG" docs={docs} onChange={setDocs} />
              <div className="rounded-xl bg-sage-50 p-3 text-xs text-ink-muted dark:bg-white/5"><ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> Identity, degree, and registration documents are required. Training and insurance are optional but strengthen your profile.</div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-heading text-lg font-bold">Review & submit</h2>
              <div className="rounded-xl border border-[color:var(--border)] p-4 text-sm">
                <Row label="Category">{CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]}</Row>
                <Row label="Specialties">{concerns.length || "—"} selected</Row>
                <Row label="Languages">{languages.length}</Row>
                <Row label="Documents">{docs.length} uploaded</Row>
              </div>
              <div className="space-y-2.5 rounded-xl border border-[color:var(--border)] p-4">
                <ConsentCheckbox required checked={consent.accuracy} onChange={(v) => setConsent({ ...consent, accuracy: v })}>I confirm all information and documents are accurate and mine.</ConsentCheckbox>
                <ConsentCheckbox required checked={consent.terms} onChange={(v) => setConsent({ ...consent, terms: v })}>I accept the <Link to="/terms" className="text-forest-600 underline">Professional Terms</Link>.</ConsentCheckbox>
                <ConsentCheckbox required checked={consent.bg} onChange={(v) => setConsent({ ...consent, bg: v })}>I consent to credential and background verification.</ConsentCheckbox>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            {step > 0 ? <Button variant="ghost" onClick={back}><ArrowLeft className="h-4 w-4" /> Back</Button> : <span />}
            {step < 4 ? (
              <Button onClick={next}>Continue <ArrowRight className="h-4 w-4" /></Button>
            ) : (
              <Button size="lg" disabled={!consent.accuracy || !consent.terms || !consent.bg} onClick={() => { setRole("therapist_applicant"); pushToast({ title: "Application submitted", variant: "success" }); navigate("/professional/application-status"); }}>Submit application</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between border-b border-[color:var(--border)] py-2 last:border-0"><span className="text-ink-muted">{label}</span><span className="font-medium">{children}</span></div>;
}

// --- Application status (spec §20, §23) --------------------------------------
const PIPELINE = [
  { key: "submitted", label: "Application submitted", desc: "We've received your application." },
  { key: "automated_screening", label: "Automated screening", desc: "Checking documents and registration details." },
  { key: "human_review_required", label: "Human review", desc: "A specialist is reviewing your credentials." },
  { key: "approved", label: "Approved", desc: "Welcome aboard! Your profile can go live." },
];
export function ApplicationStatus() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(1); // index into PIPELINE (demo-advanceable)
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-heading text-2xl font-bold">Application status</h1>
      <p className="mt-1 text-ink-muted">Track your verification progress. We'll email you at each step.</p>
      <Card className="mt-6 p-6">
        <div className="mb-5 flex items-center gap-3">
          <Badge tone="info"><Hourglass className="h-3.5 w-3.5" /> In review</Badge>
          <span className="text-sm text-ink-muted">Estimated completion: 3–5 business days</span>
        </div>
        <ol className="relative space-y-6 border-l border-[color:var(--border)] pl-6">
          {PIPELINE.map((p, i) => {
            const done = i < stage, current = i === stage;
            return (
              <li key={p.key} className="relative">
                <span className={cn("absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border-2", done ? "border-success bg-success text-white" : current ? "border-forest bg-white dark:bg-[#122623]" : "border-[color:var(--border)] bg-white dark:bg-[#122623]")}>
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : current ? <Clock className="h-3 w-3 text-forest" /> : <span className="h-2 w-2 rounded-full bg-ink-faint" />}
                </span>
                <p className={cn("font-medium", current && "text-forest-700 dark:text-sage-100")}>{p.label}</p>
                <p className="text-sm text-ink-muted">{p.desc}</p>
                {current && i === 2 && <div className="mt-2 rounded-lg bg-warning-soft/50 p-2.5 text-xs text-warning"><AlertTriangle className="mr-1 inline h-3.5 w-3.5" /> We may request additional documents if anything needs clarifying.</div>}
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex gap-2">
          {stage < 3 ? <Button variant="outline" size="sm" onClick={() => setStage(stage + 1)}><RefreshCw className="h-3.5 w-3.5" /> Advance (demo)</Button> : <Button onClick={() => navigate("/professional/onboarding")}>Set up my profile <ArrowRight className="h-4 w-4" /></Button>}
          <Button variant="ghost" size="sm" onClick={() => navigate("/professional/verification")}>View documents</Button>
        </div>
      </Card>
    </div>
  );
}

// --- Profile onboarding (spec §21) -------------------------------------------
export function Onboarding() {
  const navigate = useNavigate();
  const { setRole, pushToast } = useStore();
  const [step, setStep] = useState(0);
  const steps = ["About you", "Your approach", "Services & pricing", "Availability"];
  return (
    <div className="flex min-h-screen flex-col bg-[color:var(--page)]">
      <header className="flex h-16 items-center justify-between border-b border-[color:var(--border)] px-5"><Logo /><button onClick={() => { setRole("therapist"); navigate("/professional/dashboard"); }} className="text-sm text-ink-muted">Finish later</button></header>
      <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
        <h1 className="font-heading text-2xl font-bold">Set up your public profile</h1>
        <p className="mt-1 text-ink-muted">This is what clients see. You can edit everything later.</p>
        <div className="my-6"><StepProgress steps={steps} current={step} /></div>
        <Card className="space-y-4 p-6">
          {step === 0 && (<>
            <Field label="Professional title" hint="e.g. Clinical Psychologist, 8 yrs"><Input defaultValue={DEMO_THERAPIST.title} /></Field>
            <Field label="Short bio" hint="One line shown on your card"><Input defaultValue={DEMO_THERAPIST.shortBio} /></Field>
            <Field label="Full bio"><Textarea rows={4} defaultValue={DEMO_THERAPIST.bio} /></Field>
          </>)}
          {step === 1 && (<>
            <Field label="Your therapeutic philosophy"><Textarea rows={3} defaultValue={DEMO_THERAPIST.philosophy} /></Field>
            <Field label="What clients can expect"><Textarea rows={3} defaultValue={DEMO_THERAPIST.whatToExpect} /></Field>
            <div><p className="mb-2 text-sm font-medium">Client populations</p><div className="flex flex-wrap gap-2">{CLIENT_POPULATIONS.slice(0, 8).map((p) => <Chip key={p}>{p}</Chip>)}</div></div>
          </>)}
          {step === 2 && (<>
            <p className="text-sm text-ink-muted">Set your session fees (USD base; clients see their local currency).</p>
            {[30, 45, 60, 90].map((d) => <div key={d} className="flex items-center gap-3"><span className="w-20 text-sm">{d} min</span><Input type="number" defaultValue={String(40 + d)} className="flex-1" /></div>)}
          </>)}
          {step === 3 && (<>
            <p className="text-sm text-ink-muted">Pick the days you usually work. You'll fine-tune hours in your calendar.</p>
            <div className="flex flex-wrap gap-2">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <Chip key={d} active={["Mon", "Tue", "Wed", "Thu"].includes(d)}>{d}</Chip>)}</div>
            <Field label="Default hours"><div className="flex items-center gap-2"><Input type="time" defaultValue="10:00" /><span>to</span><Input type="time" defaultValue="18:00" /></div></Field>
          </>)}
          <div className="flex justify-between pt-2">
            {step > 0 ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" /> Back</Button> : <span />}
            {step < 3 ? <Button onClick={() => setStep(step + 1)}>Continue <ArrowRight className="h-4 w-4" /></Button> : <Button onClick={() => { setRole("therapist"); pushToast({ title: "Profile published!", variant: "success" }); navigate("/professional/dashboard"); }}>Publish profile</Button>}
          </div>
        </Card>
      </div>
    </div>
  );
}

// --- Verification center (spec §23) ------------------------------------------
export function Verification() {
  const { pushToast } = useStore();
  const docs = [
    { type: "Identity", status: "verified" as const },
    { type: "Master's degree", status: "verified" as const },
    { type: "Registration (RCI)", status: "verified" as const },
    { type: "Training certificate", status: "received" as const },
    { type: "Professional insurance", status: "pending" as const },
  ];
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-heading text-2xl font-bold">Verification center</h1>
      <p className="mt-1 text-ink-muted">Your credential status and renewals.</p>
      <Card className="mt-5 border-success/30 bg-success-soft/40 p-4">
        <p className="flex items-center gap-2 font-medium text-success"><Award className="h-5 w-5" /> Verified professional</p>
        <p className="mt-1 text-sm text-ink-soft dark:text-sage-100">Your profile carries the verified badge. Keep your registration current to stay listed.</p>
      </Card>
      <div className="mt-5 space-y-2">
        {docs.map((d) => (
          <Card key={d.type} className="flex items-center gap-3 p-3.5">
            <FileText className="h-5 w-5 text-forest" />
            <span className="flex-1 text-sm font-medium">{d.type}</span>
            <StatusIndicator status={d.status} />
            {d.status !== "verified" && <Button size="sm" variant="outline" onClick={() => pushToast({ title: "Re-upload (simulated)", variant: "info" })}><Upload className="h-3.5 w-3.5" /> Upload</Button>}
          </Card>
        ))}
      </div>
      <Card className="mt-5 p-4">
        <div className="flex items-center justify-between"><p className="text-sm font-medium">Registration expiry</p><Badge tone="warning">Renews 2027-03-31</Badge></div>
        <Progress value={70} className="mt-3" />
        <p className="mt-2 text-xs text-ink-muted">We'll remind you 60 days before expiry so your listing never lapses.</p>
      </Card>
    </div>
  );
}
