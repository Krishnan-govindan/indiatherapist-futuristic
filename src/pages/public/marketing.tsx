import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, CheckCircle2, Sparkles, ShieldCheck, Wallet, CalendarCheck, Users, Globe2,
  ChevronDown, FileText, GraduationCap, HeartHandshake, Clock, Star,
} from "lucide-react";
import { Button, Badge, Card, SectionHeading, cn } from "@/components/ui";
import { TherapistCard } from "@/components/therapist";
import { CONCERNS, concernLabel } from "@/lib/taxonomy";
import { PUBLISHED_THERAPISTS } from "@/lib/mockData";

const SERVICE_FORMATS = [
  { slug: "individual-therapy", title: "Individual therapy", desc: "One-to-one online sessions tailored to you." },
  { slug: "couples-counseling", title: "Couples counseling", desc: "Work through relationship concerns together." },
  { slug: "premarital-counseling", title: "Premarital counseling", desc: "Build a strong foundation before marriage." },
  { slug: "family-therapy", title: "Family therapy", desc: "Navigate family dynamics and communication." },
];

export function Services() {
  const navigate = useNavigate();
  return (
    <div className="it-container py-12">
      <SectionHeading eyebrow="Therapy services" title="Find the right kind of support" subtitle="Browse by format or by concern. Specialties are not diagnoses — we help you match with a therapist whose scope fits your needs." />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICE_FORMATS.map((s) => (
          <Card key={s.slug} hover className="p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-200 text-forest-700"><HeartHandshake className="h-5 w-5" /></span>
            <h3 className="mt-3 font-heading font-bold">{s.title}</h3>
            <p className="mt-1.5 text-sm text-ink-muted">{s.desc}</p>
            <Link to={`/services/${s.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-forest-600">Learn more <ArrowRight className="h-3.5 w-3.5" /></Link>
          </Card>
        ))}
      </div>

      <h2 className="mt-14 font-heading text-2xl font-bold">Browse by concern</h2>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {CONCERNS.map((c) => (
          <button key={c.id} onClick={() => navigate(`/services/${c.id}`)} className="group flex items-center justify-between rounded-2xl border border-[color:var(--border)] bg-white p-4 text-left hover:border-forest/40 dark:bg-white/5">
            <span className="text-sm font-medium">{c.label}</span>
            <ArrowRight className="h-4 w-4 text-ink-faint group-hover:text-forest" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ServiceDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const concern = CONCERNS.find((c) => c.id === slug);
  const format = SERVICE_FORMATS.find((f) => f.slug === slug);
  const title = concern?.label ?? format?.title ?? "Therapy service";
  const relevant = concern
    ? PUBLISHED_THERAPISTS.filter((t) => t.concerns.includes(concern.id)).slice(0, 4)
    : PUBLISHED_THERAPISTS.filter((t) => t.couplesExperience).slice(0, 4);

  return (
    <div className="it-container py-12">
      <Link to="/services" className="text-sm text-ink-muted hover:text-ink">← All services</Link>
      <div className="mt-4 max-w-3xl">
        <Badge tone="lavender">Therapy service</Badge>
        <h1 className="mt-3 font-heading text-4xl font-bold">{title}</h1>
        <p className="mt-3 text-lg text-ink-muted">
          Support for {title.toLowerCase()} with qualified Indian therapists who understand the cultural context. Sessions are online, confidential, and available across timezones.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => navigate(concern ? `/therapists?concern=${concern.id}` : "/therapists")}>See therapists</Button>
          <Button variant="outline" onClick={() => navigate("/client/matching")}><Sparkles className="h-4 w-4" /> Find my match</Button>
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[["What it helps with", "Understand triggers, build coping strategies, and feel more in control week to week."], ["How sessions work", "Regular online video sessions, typically 45–60 minutes, at a cadence you and your therapist agree."], ["Finding the right fit", "Filter by language, approach and experience. It's okay to try a couple of therapists to find your fit."]].map(([h, b]) => (
          <Card key={h} className="p-6"><h3 className="font-heading font-bold">{h}</h3><p className="mt-2 text-sm text-ink-muted">{b}</p></Card>
        ))}
      </div>

      <h2 className="mt-12 font-heading text-2xl font-bold">Therapists for {title.toLowerCase()}</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {relevant.map((t) => <TherapistCard key={t.id} t={t} />)}
      </div>
    </div>
  );
}

export function HowItWorks() {
  const steps = [
    { icon: Sparkles, t: "Discover", d: "Search or take a short, optional questionnaire. Browse freely without creating an account." },
    { icon: Users, t: "Compare", d: "Filter and compare therapists by language, concern, price, availability and NRI experience." },
    { icon: CalendarCheck, t: "Book", d: "Pick a time that works in your timezone and reserve your slot. Pay securely (simulated)." },
    { icon: HeartHandshake, t: "Meet", d: "Join the waiting room, then your session by secure video. Review and rebook if it's a fit." },
  ];
  return (
    <div className="it-container py-12">
      <SectionHeading eyebrow="How it works" title="From first search to first session" center />
      <div className="mt-10 grid gap-6 md:grid-cols-4">
        {steps.map((s, i) => (
          <Card key={s.t} className="p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-white"><s.icon className="h-6 w-6" /></div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-forest-400">Step {i + 1}</p>
            <h3 className="mt-1 font-heading font-bold">{s.t}</h3>
            <p className="mt-2 text-sm text-ink-muted">{s.d}</p>
          </Card>
        ))}
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <Card className="p-7"><h3 className="font-heading text-xl font-bold">For clients</h3><ul className="mt-4 space-y-2.5 text-sm">{["Browse without signing in","Transparent pricing in your currency","Secure, confidential video sessions","Easy rescheduling and cancellation","Private feedback and optional reviews"].map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-forest" />{x}</li>)}</ul><Link to="/register" className="mt-5 inline-block"><Button>Get started</Button></Link></Card>
        <Card className="p-7"><h3 className="font-heading text-xl font-bold">For therapists</h3><ul className="mt-4 space-y-2.5 text-sm">{["Apply and get credential-reviewed","Set your own availability and fees","Manage appointments and earnings","Reach clients across the diaspora","Keep a verified public profile"].map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-forest" />{x}</li>)}</ul><Link to="/join-as-therapist" className="mt-5 inline-block"><Button variant="outline">Join as a therapist</Button></Link></Card>
      </div>
    </div>
  );
}

export function About() {
  return (
    <div className="it-container max-w-3xl py-12">
      <Badge tone="lavender">Our mission</Badge>
      <h1 className="mt-3 font-heading text-4xl font-bold">Mental health care that speaks your language</h1>
      <p className="mt-4 text-lg text-ink-muted">India Therapist began with a simple observation: therapy works best when you don't have to translate your world first. For Indians and NRIs, that means a therapist who understands family expectations, cultural context, and the particular loneliness of being far from home.</p>
      <div className="mt-8 space-y-4 text-ink-soft dark:text-sage-100">
        <p>We're building a self-service marketplace where you can discover, compare and book qualified Indian therapists independently — no waiting for a coordinator, no guesswork about who's a good fit.</p>
        <p>We keep our NRI-focused roots while expanding to support everyone living in India. Every therapist is credential-reviewed, every session is private, and pricing is always transparent.</p>
      </div>
      <Card className="mt-8 border-lavender-200 bg-lavender-50 p-5 dark:border-lavender/20 dark:bg-lavender/10">
        <p className="text-sm text-ink-soft dark:text-sage-100"><strong>Demonstration environment.</strong> This site is a product demonstration. All therapists, reviews, bookings, payments and verification are simulated with fictional data. No real clinical service is provided here, and no regulatory compliance (HIPAA, GDPR, DPDP) is claimed.</p>
      </Card>
    </div>
  );
}

export function JoinAsTherapist() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const benefits = [
    { icon: Wallet, t: "Set your own rates", d: "You decide your fees and keep control of your pricing." },
    { icon: Clock, t: "Own your calendar", d: "Publish availability and buffers that suit your practice." },
    { icon: Globe2, t: "Reach the diaspora", d: "Be discovered by clients looking for exactly your expertise." },
    { icon: ShieldCheck, t: "Verified profile", d: "A credential-reviewed badge builds client trust." },
  ];
  const steps = ["Create your professional account", "Add personal & professional information", "Submit credential documents", "Set services, pricing & availability", "Credential review (AI-assisted + human)", "Publish your profile and get discovered"];
  const faqs = [
    { q: "Who can apply?", a: "Qualified mental health professionals — clinical and counseling psychologists, psychotherapists, counselors and marriage & family counselors — with appropriate qualifications and, where applicable, professional registration." },
    { q: "How long does verification take?", a: "In this demonstration it's instant to inspect. In production, AI-assisted screening runs first, followed by human review; timelines depend on document completeness." },
    { q: "What commission does the platform take?", a: "A clearly disclosed, configurable platform fee (shown as a demonstration percentage during onboarding). Your estimated earnings are previewed before you publish." },
  ];
  return (
    <div>
      <section className="surface-2 border-b border-[color:var(--border)]">
        <div className="it-container grid gap-8 py-14 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge tone="forest">For professionals</Badge>
            <h1 className="mt-3 font-heading text-4xl font-bold">Build your private practice with India Therapist</h1>
            <p className="mt-4 text-lg text-ink-muted">Join a marketplace of credential-reviewed Indian therapists. We handle discovery, scheduling and payments so you can focus on your clients.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/professional/register"><Button size="lg">Start your application</Button></Link>
              <Link to="/login"><Button size="lg" variant="outline">Existing professional? Log in</Button></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {benefits.map((b) => (
              <Card key={b.t} className="p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest"><b.icon className="h-5 w-5" /></span><h3 className="mt-3 font-heading font-bold">{b.t}</h3><p className="mt-1 text-sm text-ink-muted">{b.d}</p></Card>
            ))}
          </div>
        </div>
      </section>

      <section className="it-container py-14">
        <SectionHeading eyebrow="Onboarding" title="How to join" center />
        <div className="mx-auto mt-8 max-w-2xl space-y-3">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-4 rounded-2xl border border-[color:var(--border)] bg-white p-4 dark:bg-white/5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-white">{i + 1}</span>
              <span className="font-medium">{s}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-2 py-14">
        <div className="it-container grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl font-bold">Eligibility</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {["Recognized qualification in a relevant field","Professional registration where applicable to your scope","Commitment to confidentiality and ethical practice","Reliable internet for online video sessions"].map((x) => <li key={x} className="flex gap-2"><GraduationCap className="h-4 w-4 text-forest" />{x}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-2xl font-bold">Questions</h2>
            <div className="mt-4 space-y-2">
              {faqs.map((f, i) => (
                <Card key={i} className="overflow-hidden">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-medium">{f.q}<ChevronDown className={cn("h-4 w-4 transition-transform", openFaq === i && "rotate-180")} /></button>
                  {openFaq === i && <p className="px-4 pb-4 text-sm text-ink-muted">{f.a}</p>}
                </Card>
              ))}
            </div>
          </div>
        </div>
        <div className="it-container mt-10 text-center"><Link to="/professional/register"><Button size="lg">Apply now</Button></Link></div>
      </section>
    </div>
  );
}

const ARTICLES = [
  { slug: "first-therapy-session", title: "What to expect in your first therapy session", tag: "Getting started", read: "5 min" },
  { slug: "nri-homesickness", title: "Homesickness is real: coping as an NRI", tag: "NRI life", read: "6 min" },
  { slug: "talking-to-family", title: "Talking to Indian families about therapy", tag: "Family", read: "7 min" },
  { slug: "workplace-burnout", title: "Recognizing and recovering from burnout", tag: "Work", read: "5 min" },
  { slug: "choosing-therapist", title: "How to choose the right therapist for you", tag: "Guides", read: "8 min" },
  { slug: "anxiety-toolkit", title: "A simple toolkit for everyday anxiety", tag: "Anxiety", read: "4 min" },
];

export function Resources() {
  return (
    <div className="it-container py-12">
      <SectionHeading eyebrow="Resources" title="Articles & guides" subtitle="Practical, culturally-aware reading on therapy, relationships and life between worlds." />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((a) => (
          <Link key={a.slug} to={`/blogs/${a.slug}`}>
            <Card hover className="h-full overflow-hidden">
              <div className="h-36 bg-gradient-to-br from-sage-200 to-lavender-200" />
              <div className="p-5">
                <div className="flex items-center gap-2"><Badge tone="lavender">{a.tag}</Badge><span className="text-xs text-ink-muted">{a.read} read</span></div>
                <h3 className="mt-2 font-heading font-bold leading-snug">{a.title}</h3>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const article = ARTICLES.find((a) => a.slug === slug) ?? ARTICLES[0];
  return (
    <div className="it-container max-w-3xl py-12">
      <Link to="/resources" className="text-sm text-ink-muted hover:text-ink">← All articles</Link>
      <Badge tone="lavender" className="mt-4">{article.tag}</Badge>
      <h1 className="mt-3 font-heading text-4xl font-bold">{article.title}</h1>
      <p className="mt-2 text-sm text-ink-muted">{article.read} read · Demonstration content</p>
      <div className="mt-6 h-56 rounded-2xl bg-gradient-to-br from-sage-200 to-lavender-200" />
      <article className="prose mt-8 max-w-none space-y-4 text-ink-soft dark:text-sage-100">
        <p>Starting therapy can feel like a big step, especially when it's your first time. This short guide walks through what typically happens and how to make the most of it.</p>
        <h2 className="font-heading text-xl font-bold">It starts with a conversation</h2>
        <p>Your first session is mostly about getting to know each other. There's no pressure to share more than you're comfortable with, and a good therapist will go at your pace.</p>
        <h2 className="font-heading text-xl font-bold">Bring what's on your mind</h2>
        <p>You don't need to prepare a perfect summary. Even "I'm not sure where to start" is a great place to begin.</p>
        <p className="rounded-xl bg-sage-50 p-4 text-sm not-prose dark:bg-white/5">This article is demonstration content for the India Therapist prototype and is not medical advice.</p>
      </article>
      <div className="mt-8"><Link to="/therapists"><Button>Find a therapist</Button></Link></div>
    </div>
  );
}
