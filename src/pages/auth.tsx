import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Phone, CheckCircle2, XCircle, Clock, ArrowLeft, ShieldCheck, Lock } from "lucide-react";
import { Button, Card, Field, Input, Select, SegmentedControl, Badge, cn } from "@/components/ui";
import { OTPInput, PasswordInput, ConsentCheckbox, GooglePicker } from "@/components/formkit";
import { Logo } from "@/components/common";
import { useStore } from "@/lib/store";
import { COUNTRIES } from "@/lib/taxonomy";
import { POLICY_VERSIONS } from "@/lib/mockData";

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="it-container flex min-h-[calc(100vh-8rem)] items-center justify-center py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[color:var(--border)] bg-white shadow-card dark:bg-[#122623] lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-forest p-10 text-sage-100 lg:flex">
          <Logo onDark />
          <div>
            <h2 className="font-heading text-3xl font-bold text-white">Therapy that understands where you come from.</h2>
            <p className="mt-3 text-sage-200">Join thousands of Indians and NRIs finding culturally-aware support.</p>
          </div>
          <div className="space-y-2.5 text-sm">
            {["Credential-reviewed therapists", "10+ Indian languages", "Private & confidential"].map((x) => (
              <p key={x} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-sage-300" />{x}</p>
            ))}
          </div>
        </div>
        <div className="p-7 sm:p-10">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-4 font-heading text-2xl font-bold lg:mt-0">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-ink-muted">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center justify-center gap-3 rounded-xl border border-[color:var(--border)] bg-white py-2.5 text-sm font-medium hover:bg-sage-50 dark:bg-white/5">
      <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"/></svg>
      Continue with Google
    </button>
  );
}

// ---------------------------------------------------------------------------
export function Login() {
  const navigate = useNavigate();
  const { setRole, pushToast, loginIntent, setLoginIntent } = useStore();
  const [tab, setTab] = useState<"email" | "phone">("email");
  const [picker, setPicker] = useState(false);
  const [email, setEmail] = useState("ananya@demo.indiatherapist.com");
  const [pw, setPw] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  // Preserve a booking intent captured before login (spec §12)
  const login = () => { setRole("client"); pushToast({ title: "Welcome back, Ananya", variant: "success" }); const to = loginIntent; setLoginIntent(null); navigate(to || "/client/home"); };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your India Therapist account." footer={<>New here? <Link to="/register" className="font-medium text-forest-600">Create an account</Link></>}>
      <GoogleButton onClick={() => setPicker(true)} />
      <div className="my-5 flex items-center gap-3 text-xs text-ink-muted"><hr className="flex-1 border-[color:var(--border)]" />or<hr className="flex-1 border-[color:var(--border)]" /></div>
      <div className="mb-4"><SegmentedControl value={tab} onChange={setTab} options={[{ value: "email", label: "Email" }, { value: "phone", label: "Phone" }]} /></div>
      {tab === "email" ? (
        <form onSubmit={(e) => { e.preventDefault(); login(); }} className="space-y-4">
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <Field label="Password"><PasswordInput value={pw} onChange={setPw} placeholder="Your password" /></Field>
          <div className="flex justify-end"><Link to="/forgot-password" className="text-sm text-forest-600">Forgot password?</Link></div>
          <Button type="submit" className="w-full" size="lg">Log in</Button>
        </form>
      ) : (
        <div className="space-y-4">
          {!otpSent ? (
            <>
              <div className="flex gap-2">
                <div className="w-28"><Select defaultValue="+1">{COUNTRIES.map((c) => <option key={c.code} value={c.dialCode}>{c.flag} {c.dialCode}</option>)}</Select></div>
                <Input placeholder="Phone number" className="flex-1" />
              </div>
              <Button className="w-full" size="lg" onClick={() => { setOtpSent(true); pushToast({ title: "OTP sent (simulated): 123456", variant: "info" }); }}>Send OTP</Button>
            </>
          ) : (
            <>
              <Field label="Enter the 6-digit code" hint="Demo code: 123456"><OTPInput value={otp} onChange={setOtp} /></Field>
              <Button className="w-full" size="lg" disabled={otp.length < 6} onClick={login}>Verify & log in</Button>
            </>
          )}
        </div>
      )}
      <GooglePicker open={picker} onClose={() => setPicker(false)} onPick={() => { setPicker(false); login(); }} />
    </AuthShell>
  );
}

// ---------------------------------------------------------------------------
export function Register() {
  const navigate = useNavigate();
  const { pushToast } = useStore();
  const [tab, setTab] = useState<"email" | "phone" | "google">("email");
  const [picker, setPicker] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", country: "US", dial: "+1", phone: "", pw: "" });
  const [consents, setConsents] = useState({ adult: false, tos: false, privacy: false, mEmail: false, mPromo: false, wa: false });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const canSubmit = form.name && form.email && form.pw.length >= 8 && consents.adult && consents.tos && consents.privacy;

  const submitEmail = () => {
    const e: Record<string, string> = {};
    if (!form.name) e.name = "Please enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
    if (form.pw.length < 8) e.pw = "At least 8 characters";
    if (!consents.adult || !consents.tos || !consents.privacy) e.consent = "Required acknowledgements must be accepted";
    setErrors(e);
    if (Object.keys(e).length === 0) { pushToast({ title: "Verification email sent (simulated)", variant: "success" }); navigate("/verify-email"); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Browse freely — you only need an account to book." footer={<>Already have an account? <Link to="/login" className="font-medium text-forest-600">Log in</Link></>}>
      <div className="mb-5"><SegmentedControl value={tab} onChange={setTab} options={[{ value: "email", label: "Email" }, { value: "phone", label: "Phone" }, { value: "google", label: "Google" }]} /></div>

      {tab === "google" && (
        <div className="space-y-4">
          <GoogleButton onClick={() => setPicker(true)} />
          <p className="text-sm text-ink-muted">We'll ask for a phone number and country after you choose a Google account, then a quick policy acknowledgement.</p>
        </div>
      )}

      {tab === "phone" && (
        <div className="space-y-4">
          <Field label="Full name" error={errors.name}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></Field>
          <Field label="Mobile number">
            <div className="flex gap-2">
              <div className="w-28"><Select value={form.dial} onChange={(e) => setForm({ ...form, dial: e.target.value })}>{COUNTRIES.map((c) => <option key={c.code} value={c.dialCode}>{c.flag} {c.dialCode}</option>)}</Select></div>
              <Input className="flex-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
            </div>
          </Field>
          <ConsentBlock consents={consents} setConsents={setConsents} error={errors.consent} />
          <Button className="w-full" size="lg" onClick={() => { pushToast({ title: "OTP sent (simulated): 123456", variant: "info" }); navigate("/verify-phone"); }}>Send verification code</Button>
        </div>
      )}

      {tab === "email" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={errors.name}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></Field>
            <Field label="Email" required error={errors.email}><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Country of residence" required><Select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}</Select></Field>
            <Field label="Mobile number">
              <div className="flex gap-2">
                <div className="w-24"><Select value={form.dial} onChange={(e) => setForm({ ...form, dial: e.target.value })}>{COUNTRIES.map((c) => <option key={c.code} value={c.dialCode}>{c.dialCode}</option>)}</Select></div>
                <Input className="flex-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Number" />
              </div>
            </Field>
          </div>
          <Field label="Password" required error={errors.pw}><PasswordInput value={form.pw} onChange={(v) => setForm({ ...form, pw: v })} showStrength /></Field>
          <ConsentBlock consents={consents} setConsents={setConsents} error={errors.consent} />
          <Button className="w-full" size="lg" disabled={!canSubmit} onClick={submitEmail}>Create account</Button>
        </div>
      )}

      <GooglePicker open={picker} onClose={() => setPicker(false)} onPick={() => { setPicker(false); navigate("/verify-phone"); }} />
    </AuthShell>
  );
}

function ConsentBlock({ consents, setConsents, error }: { consents: any; setConsents: (c: any) => void; error?: string }) {
  return (
    <div className="space-y-2.5 rounded-xl border border-[color:var(--border)] p-4">
      <ConsentCheckbox required checked={consents.adult} onChange={(v) => setConsents({ ...consents, adult: v })}>I confirm I am 18 years of age or older.</ConsentCheckbox>
      <ConsentCheckbox required checked={consents.tos} onChange={(v) => setConsents({ ...consents, tos: v })}>I accept the <Link to="/terms" className="text-forest-600 underline">Terms of Service</Link>.</ConsentCheckbox>
      <ConsentCheckbox required checked={consents.privacy} onChange={(v) => setConsents({ ...consents, privacy: v })}>I acknowledge the <Link to="/privacy" className="text-forest-600 underline">Privacy Policy</Link>.</ConsentCheckbox>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
      <hr className="border-[color:var(--border)]" />
      <p className="text-xs font-medium text-ink-muted">Optional — we never pre-select these:</p>
      <ConsentCheckbox checked={consents.mEmail} onChange={(v) => setConsents({ ...consents, mEmail: v })}>Send me helpful marketing emails.</ConsentCheckbox>
      <ConsentCheckbox checked={consents.mPromo} onChange={(v) => setConsents({ ...consents, mPromo: v })}>Send me occasional promotional messages.</ConsentCheckbox>
      <ConsentCheckbox checked={consents.wa} onChange={(v) => setConsents({ ...consents, wa: v })}>Contact me on WhatsApp for reminders.</ConsentCheckbox>
    </div>
  );
}

// ---------------------------------------------------------------------------
export function VerifyEmail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const state = params.get("state") ?? "success";
  const config = {
    success: { icon: CheckCircle2, tone: "text-success", title: "Email verified", body: "Your email is confirmed. Let's set up your preferences.", cta: "Continue", to: "/client/onboarding" },
    expired: { icon: Clock, tone: "text-warning", title: "Link expired", body: "This verification link has expired. We can send you a new one.", cta: "Resend email", to: "" },
    invalid: { icon: XCircle, tone: "text-danger", title: "Invalid link", body: "This verification link isn't valid. Please request a new one.", cta: "Resend email", to: "" },
  }[state] ?? { icon: CheckCircle2, tone: "text-success", title: "Email verified", body: "Your email is confirmed.", cta: "Continue", to: "/client/onboarding" };
  const Icon = config.icon;
  const { pushToast } = useStore();
  return (
    <AuthShell title="Email verification">
      <div className="flex flex-col items-center py-6 text-center">
        <Icon className={cn("h-16 w-16", config.tone)} />
        <h2 className="mt-4 font-heading text-xl font-bold">{config.title}</h2>
        <p className="mt-2 max-w-sm text-sm text-ink-muted">{config.body}</p>
        <Button className="mt-6" size="lg" onClick={() => config.to ? navigate(config.to) : pushToast({ title: "Verification email resent (simulated)", variant: "success" })}>{config.cta}</Button>
        <div className="mt-4 flex gap-2 text-xs text-ink-faint">
          <Link to="/verify-email?state=success" className="underline">success</Link>·
          <Link to="/verify-email?state=expired" className="underline">expired</Link>·
          <Link to="/verify-email?state=invalid" className="underline">invalid</Link>
        </div>
      </div>
    </AuthShell>
  );
}

// ---------------------------------------------------------------------------
export function VerifyPhone() {
  const navigate = useNavigate();
  const { pushToast } = useStore();
  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(30);
  useEffect(() => { if (seconds <= 0) return; const t = setTimeout(() => setSeconds((s) => s - 1), 1000); return () => clearTimeout(t); }, [seconds]);
  const invalid = otp.length === 6 && otp !== "123456";
  return (
    <AuthShell title="Verify your phone" subtitle="We sent a 6-digit code (demo: 123456).">
      <div className="space-y-5">
        <OTPInput value={otp} onChange={setOtp} />
        {invalid && <p className="text-sm font-medium text-danger">That code isn't correct. Please try again.</p>}
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-muted">Didn't get it?</span>
          {seconds > 0 ? <span className="text-ink-muted">Resend in {seconds}s</span> : <button onClick={() => { setSeconds(30); pushToast({ title: "Code resent (simulated)", variant: "info" }); }} className="font-medium text-forest-600">Resend code</button>}
        </div>
        <Button className="w-full" size="lg" disabled={otp !== "123456"} onClick={() => navigate("/client/onboarding")}>Verify & continue</Button>
        <p className="text-center text-xs text-ink-faint">Simulated OTP — no real SMS is sent.</p>
      </div>
    </AuthShell>
  );
}

// ---------------------------------------------------------------------------
export function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  return (
    <AuthShell title="Reset your password" footer={<Link to="/login" className="inline-flex items-center gap-1 text-forest-600"><ArrowLeft className="h-3.5 w-3.5" /> Back to login</Link>}>
      {!sent ? (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
          <p className="text-sm text-ink-muted">Enter your email and we'll send a reset link (simulated).</p>
          <Field label="Registered email"><Input type="email" placeholder="you@example.com" required /></Field>
          <Button type="submit" className="w-full" size="lg">Send reset link</Button>
        </form>
      ) : (
        <div className="flex flex-col items-center py-4 text-center">
          <Mail className="h-14 w-14 text-forest" />
          <h2 className="mt-4 font-heading text-lg font-bold">Check your inbox</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">If an account exists, we've sent a reset link. For this demo, open the reset screen directly.</p>
          <Button className="mt-5" onClick={() => navigate("/reset-password")}>Open reset link (demo)</Button>
        </div>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const { pushToast } = useStore();
  const [pw, setPw] = useState(""); const [confirm, setConfirm] = useState(""); const [done, setDone] = useState(false);
  const mismatch = confirm.length > 0 && pw !== confirm;
  if (done) {
    return (
      <AuthShell title="Password reset">
        <div className="flex flex-col items-center py-6 text-center">
          <CheckCircle2 className="h-16 w-16 text-success" />
          <h2 className="mt-4 font-heading text-xl font-bold">All set</h2>
          <p className="mt-2 text-sm text-ink-muted">Your password has been reset (simulated).</p>
          <Button className="mt-6" onClick={() => navigate("/login")}>Back to login</Button>
        </div>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Choose a new password">
      <div className="space-y-4">
        <Field label="New password"><PasswordInput value={pw} onChange={setPw} showStrength /></Field>
        <Field label="Confirm password" error={mismatch ? "Passwords don't match" : undefined}><PasswordInput value={confirm} onChange={setConfirm} placeholder="Re-enter password" /></Field>
        <Button className="w-full" size="lg" disabled={pw.length < 8 || pw !== confirm} onClick={() => { setDone(true); pushToast({ title: "Password updated (simulated)", variant: "success" }); }}>Reset password</Button>
      </div>
    </AuthShell>
  );
}

// ---------------------------------------------------------------------------
export function AcceptPolicies() {
  const navigate = useNavigate();
  const { setRole, pushToast } = useStore();
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const required = POLICY_VERSIONS.filter((p) => p.type === "privacy" || p.type === "terms");
  const all = required.every((p) => accepted[p.type]);
  return (
    <AuthShell title="Updated policies" subtitle="We've updated some policies since your last visit. Please review and acknowledge to continue.">
      <div className="space-y-3">
        {required.map((p) => (
          <Card key={p.type} className="flex items-start gap-3 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-forest" />
            <div className="flex-1">
              <p className="font-medium capitalize">{p.type === "terms" ? "Terms of Service" : "Privacy Policy"} <Badge tone="neutral">v{p.version}</Badge></p>
              <p className="text-xs text-ink-muted">Effective {p.effectiveDate} · <Link to={`/${p.type === "terms" ? "terms" : "privacy"}`} className="text-forest-600 underline">Read</Link></p>
              <div className="mt-2"><ConsentCheckbox checked={accepted[p.type] ?? false} onChange={(v) => setAccepted({ ...accepted, [p.type]: v })}>I acknowledge the updated {p.type === "terms" ? "Terms" : "Privacy Policy"}.</ConsentCheckbox></div>
            </div>
          </Card>
        ))}
        <Button className="w-full" size="lg" disabled={!all} onClick={() => { setRole("client"); pushToast({ title: "Policies acknowledged", variant: "success" }); navigate("/client/home"); }}>Accept & continue</Button>
      </div>
    </AuthShell>
  );
}
