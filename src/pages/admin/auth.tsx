// ============================================================================
// Admin authentication (simulated, demo-only — spec §6). A SEPARATE login from
// client/therapist. Fixes "anyone can access /admin": the /admin tree is gated.
// ============================================================================
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, Mail, KeyRound, ArrowRight, Loader2, AlertTriangle } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { ADMIN_TEAM } from "@/lib/adminData";
import { Button, Card, Field, Input, cn } from "@/components/ui";

function Shell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-900 p-4" style={{ background: "radial-gradient(1200px 600px at 50% -10%, rgba(46,94,78,0.45), transparent), var(--page)" }}>
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest font-heading text-base font-bold text-white">IT</span>
          <div><p className="font-heading text-lg font-bold">India Therapist</p><p className="text-xs text-ink-faint">Admin Command Center</p></div>
        </div>
        <Card className="p-6">
          <h1 className="font-heading text-xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
          {children}
        </Card>
        <p className="mt-4 text-center text-xs text-ink-faint">Demonstration environment. Simulated authentication — no real credentials are stored. Frontend access control is not production security.</p>
      </div>
    </div>
  );
}

export function AdminLogin() {
  const navigate = useNavigate();
  const login = useAdminStore((s) => s.login);
  const [email, setEmail] = useState("priya@admin.indiatherapist.com");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const member = ADMIN_TEAM.find((m) => m.email === email);
    if (!member) { setError("No admin account found for that email."); return; }
    if (member.status === "suspended") { setError("This administrative account is suspended. Contact a super administrator."); return; }
    if (member.status === "invited") { setError("This invitation hasn't been accepted yet."); return; }
    if (pw.length < 4) { setError("Incorrect password. (Demo: any 4+ characters.)"); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); login(email); navigate("/admin/verify"); }, 650);
  };

  return (
    <Shell title="Administrator sign in" subtitle="Sign in to the operations command center.">
      <form onSubmit={submit} className="mt-5 space-y-4">
        {error && <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
        <Field label="Work email"><div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-ink-faint" /><Input value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" placeholder="you@admin.indiatherapist.com" /></div></Field>
        <Field label="Password"><div className="relative"><Lock className="absolute left-3 top-3 h-4 w-4 text-ink-faint" /><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="pl-9" placeholder="••••••••" /></div></Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-ink-muted"><input type="checkbox" className="rounded" /> Remember this device</label>
          <Link to="/admin/forgot-password" className="text-forest hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : <>Continue <ArrowRight className="h-4 w-4" /></>}</Button>
      </form>
      <div className="mt-5 rounded-xl bg-sage-50 p-3 text-xs text-ink-muted dark:bg-white/5">
        <p className="font-semibold text-ink-soft">Demo accounts (password: any 4+ chars):</p>
        <ul className="mt-1 space-y-0.5">
          <li>priya@admin.indiatherapist.com — Super Admin</li>
          <li>meera@admin.indiatherapist.com — Finance Manager</li>
          <li>sana@admin.indiatherapist.com — Support Agent</li>
        </ul>
        <p className="mt-1">MFA code: <strong>123456</strong></p>
      </div>
    </Shell>
  );
}

export function AdminForgotPassword() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  return (
    <Shell title="Reset your password" subtitle="We'll send a simulated reset link to your work email.">
      {sent ? (
        <div className="mt-5 rounded-xl border border-success/30 bg-success/5 p-4 text-sm text-ink-soft">
          If <strong>{email || "that account"}</strong> exists, a password reset link has been sent (simulated). <Link to="/admin/login" className="text-forest hover:underline">Back to sign in</Link>.
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="mt-5 space-y-4">
          <Field label="Work email"><Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@admin.indiatherapist.com" /></Field>
          <Button type="submit" className="w-full" size="lg">Send reset link</Button>
          <Link to="/admin/login" className="block text-center text-sm text-ink-muted hover:text-forest">Back to sign in</Link>
        </form>
      )}
    </Shell>
  );
}

export function AdminVerify() {
  const navigate = useNavigate();
  const { verifyMfa, mfaPending } = useAdminStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code !== "123456") { setError("Invalid code. (Demo code: 123456)"); return; }
    verifyMfa();
    navigate("/admin/dashboard");
  };
  if (!mfaPending && !useAdminStore.getState().adminAuthed) {
    // arrived here without logging in
    return <Shell title="Verify it's you" subtitle="Start by signing in."><Link to="/admin/login" className="mt-4 block"><Button className="w-full">Go to sign in</Button></Link></Shell>;
  }
  return (
    <Shell title="Two-factor authentication" subtitle="Enter the 6-digit code from your authenticator (simulated).">
      <form onSubmit={submit} className="mt-5 space-y-4">
        {error && <div className="rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">{error}</div>}
        <Field label="Authentication code">
          <div className="relative"><KeyRound className="absolute left-3 top-3 h-4 w-4 text-ink-faint" /><Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className="pl-9 tracking-[0.4em]" placeholder="123456" inputMode="numeric" /></div>
        </Field>
        <Button type="submit" className="w-full" size="lg"><ShieldCheck className="h-4 w-4" /> Verify & enter</Button>
        <Link to="/admin/login" className="block text-center text-sm text-ink-muted hover:text-forest">Use a different account</Link>
      </form>
    </Shell>
  );
}
