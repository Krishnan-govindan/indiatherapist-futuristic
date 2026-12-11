import { Link } from "react-router-dom";
import { LifeBuoy, Phone, ShieldAlert, Heart, ArrowLeft } from "lucide-react";
import { Button, Badge, Card, Select } from "@/components/ui";
import { useStore } from "@/lib/store";
import { COUNTRIES, CRISIS_RESOURCES, countryByCode } from "@/lib/taxonomy";

function PolicyShell({ title, version, children }: { title: string; version: string; children: React.ReactNode }) {
  return (
    <div className="it-container max-w-3xl py-12">
      <Badge tone="neutral">Demonstration policy · v{version}</Badge>
      <h1 className="mt-3 font-heading text-4xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-ink-muted">This is sample text for the India Therapist prototype. It is not legal advice and does not replace a reviewed production policy.</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-ink-soft dark:text-sage-100">{children}</div>
    </div>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h2 className="font-heading text-lg font-bold text-ink dark:text-sage-50">{children}</h2>;

export function Privacy() {
  return (
    <PolicyShell title="Privacy Policy" version="4.0">
      <H>What we collect</H>
      <p>We collect the information you provide to create an account and book sessions, and limited technical information to operate the service. We separate information that is public (like a therapist's approved profile) from information that is private (like your contact details and session history).</p>
      <H>How we use it</H>
      <p>To match you with therapists, manage bookings and payments, and keep the service safe. We never place sensitive therapy concerns or searches into URLs, analytics, or advertising systems.</p>
      <H>What we share</H>
      <p>Only what's necessary. Your assigned therapist sees the minimum information needed to provide care. We do not sell your data.</p>
      <H>Your choices</H>
      <p>You can request access to, correction of, or deletion of your data, and withdraw optional communication consents at any time from Settings.</p>
      <p className="rounded-xl bg-sage-50 p-4 text-xs dark:bg-white/5">No regulatory compliance (HIPAA, GDPR, DPDP) is claimed for this demonstration. A production release would require an appropriate assessment.</p>
    </PolicyShell>
  );
}

export function Terms() {
  return (
    <PolicyShell title="Terms of Service" version="3.1">
      <H>Using India Therapist</H>
      <p>India Therapist is a marketplace that connects clients with independent mental health professionals. We are not the provider of clinical services; therapists are independent professionals responsible for their own practice.</p>
      <H>Eligibility</H>
      <p>The service is for adults aged 18 and above. Guardian-assisted and minor support are clearly labeled future features and are not available in this release.</p>
      <H>Bookings & payments</H>
      <p>Fees are set by therapists and shown before you book. Cancellation and refund terms are described in the Cancellation Policy.</p>
      <H>Not an emergency service</H>
      <p>India Therapist does not provide crisis or emergency care. See <Link to="/urgent-help" className="text-forest-600 underline">Urgent help</Link>.</p>
    </PolicyShell>
  );
}

export function Cancellation() {
  return (
    <PolicyShell title="Cancellation & Rescheduling Policy" version="2.2">
      <H>Free changes</H>
      <p>You can cancel or reschedule free of charge up to <strong>24 hours</strong> before your session's start time.</p>
      <H>Late changes</H>
      <p>Changes within 24 hours may incur a fee or forfeit part of the session fee, depending on the therapist's policy. Eligible refunds are issued as the original payment or as session credit.</p>
      <H>No-shows</H>
      <p>If you don't join within a reasonable window, the session may be marked as a no-show and charged per policy. If a therapist doesn't attend, you receive a full refund or a free rebooking.</p>
      <p className="rounded-xl bg-sage-50 p-4 text-xs dark:bg-white/5">These rules are a configurable demonstration starting point, not a universal hard-coded policy.</p>
    </PolicyShell>
  );
}

export function UrgentHelp() {
  const { country, setCountry } = useStore();
  const resources = CRISIS_RESOURCES[country] ?? CRISIS_RESOURCES.DEFAULT;
  return (
    <div className="it-container max-w-3xl py-12">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back to home</Link>
      <div className="mt-5 rounded-3xl border border-lavender-200 bg-lavender-50 p-7 dark:border-lavender/20 dark:bg-lavender/10">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-white"><LifeBuoy className="h-7 w-7" /></span>
        <h1 className="mt-4 font-heading text-3xl font-bold">You're not alone</h1>
        <p className="mt-3 text-ink-soft dark:text-sage-100">If you're going through something painful right now, please reach out to someone who can help immediately. <strong>India Therapist is not an emergency or crisis service</strong> — but the resources below can support you right away.</p>
      </div>

      <div className="mt-6">
        <label className="text-sm font-medium">Show resources for</label>
        <div className="mt-1.5 max-w-xs"><Select value={country} onChange={(e) => setCountry(e.target.value)}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}</Select></div>
      </div>

      <div className="mt-5 space-y-3">
        <p className="flex items-center gap-2 rounded-xl bg-danger-soft p-4 text-sm font-medium text-danger"><ShieldAlert className="h-5 w-5" /> If you are in immediate danger, call your local emergency number now.</p>
        {resources.map((r) => (
          <Card key={r.label} className="flex items-center gap-4 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest/10 text-forest"><Phone className="h-5 w-5" /></span>
            <div className="flex-1"><p className="font-medium">{r.label}</p><p className="text-sm text-ink-muted">{r.value}</p></div>
          </Card>
        ))}
        <p className="text-xs text-ink-muted">Crisis resources shown are demonstration placeholders and must be verified before production use.</p>
      </div>

      <Card className="mt-6 p-6 text-center">
        <Heart className="mx-auto h-8 w-8 text-forest" />
        <p className="mt-3 text-ink-soft dark:text-sage-100">When you're ready, we can help you find ongoing support with a therapist who understands you.</p>
        <Link to="/therapists" className="mt-4 inline-block"><Button variant="outline">Explore therapists</Button></Link>
      </Card>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="it-container flex flex-col items-center py-24 text-center">
      <p className="font-heading text-6xl font-extrabold text-forest-300">404</p>
      <h1 className="mt-2 font-heading text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-sm text-ink-muted">The page you're looking for doesn't exist or may have moved.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/"><Button>Go home</Button></Link>
        <Link to="/therapists"><Button variant="outline">Find a therapist</Button></Link>
      </div>
    </div>
  );
}
