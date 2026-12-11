import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck, Sparkles, Globe2, HeartHandshake, Clock, Languages as LangIcon,
  ChevronDown, Quote, ArrowRight, Users, Wallet, CheckCircle2, Plane, Home as HomeIcon,
} from "lucide-react";
import { SearchBar } from "@/components/search";
import { TherapistCard } from "@/components/therapist";
import { CrisisBanner } from "@/components/common";
import { Button, Badge, Card, SectionHeading, cn } from "@/components/ui";
import { CONCERNS, LANGUAGES, languageLabel } from "@/lib/taxonomy";
import { PUBLISHED_THERAPISTS } from "@/lib/mockData";

const FEATURED = [...PUBLISHED_THERAPISTS].filter((t) => !t.isNew).sort((a, b) => b.rating - a.rating).slice(0, 4);

const HOW_STEPS = [
  { icon: Sparkles, title: "Tell us what you need", body: "Search or answer a few optional questions. No trauma disclosures required to browse." },
  { icon: Users, title: "Discover & compare", body: "Filter by language, concern, price, availability and NRI experience. Compare up to three." },
  { icon: Clock, title: "Book a time that works", body: "See real availability converted to your timezone and reserve a slot in minutes." },
  { icon: HeartHandshake, title: "Meet by secure video", body: "Join from the waiting room when it's time. Rebook easily if it's a good fit." },
];

const FAQS = [
  { q: "Are the therapists verified?", a: "Every therapist goes through a credential review before being listed. The verified badge reflects that this demonstration review was completed — it is not a guarantee of clinical outcome." },
  { q: "Can therapists in India see me if I live abroad?", a: "Service eligibility depends on the professional's scope and your location. We check eligibility during booking and only show therapists who can support your country." },
  { q: "What does a session cost?", a: "Fees are set by each therapist and shown on their profile. You can filter by price range and see an estimate in your currency; the final billed currency is confirmed at checkout." },
  { q: "Is my information private?", a: "We separate what is public from what is private. We never ask you to disclose diagnoses or trauma just to browse, and sensitive information is not placed in search terms or URLs." },
  { q: "Is this an emergency service?", a: "No. India Therapist is not a crisis or emergency service. If you are in immediate danger, please contact local emergency services or a crisis helpline." },
];

export function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const go = (query: string) => navigate(`/therapists${query ? `?q=${encodeURIComponent(query)}` : ""}`);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-sage-50 to-[color:var(--page)] dark:from-forest/10" />
        <div className="it-container grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <Badge tone="lavender"><Sparkles className="h-3.5 w-3.5" /> Culturally-aware mental health care</Badge>
            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.1] md:text-5xl">
              Therapy that understands <span className="text-forest-600">where you come from</span>.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-ink-muted">
              Connect with qualified Indian therapists who speak your language and understand your family, culture and life — whether you're in India or an NRI anywhere in the world.
            </p>
            <div className="mt-6 max-w-xl">
              <SearchBar value={q} onChange={setQ} onSubmit={go} size="lg" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-muted">Popular:</span>
              {["anxiety", "marriage", "nri", "workplace"].map((c) => (
                <button key={c} onClick={() => navigate(`/therapists?concern=${c}`)} className="rounded-full border border-[color:var(--border)] bg-white px-3 py-1 text-sm hover:border-forest/40 dark:bg-white/5">
                  {CONCERNS.find((x) => x.id === c)?.label}
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate("/client/matching")}><Sparkles className="h-4 w-4" /> Find my match</Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/therapists")}>Browse all therapists</Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-forest" /> Credential-reviewed therapists</span>
              <span className="inline-flex items-center gap-1.5"><Globe2 className="h-4 w-4 text-forest" /> 10+ Indian languages</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-forest" /> Timezone-friendly booking</span>
            </div>
          </div>

          <div className="relative">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold">Verified therapists</h3>
                <Badge tone="forest">{PUBLISHED_THERAPISTS.length}+ available</Badge>
              </div>
              <div className="mt-4 space-y-3">
                {FEATURED.slice(0, 3).map((t) => (
                  <Link key={t.id} to={`/therapists/${t.slug}`} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-2.5 transition-colors hover:border-forest/40">
                    <img src={t.photoUrl} alt="" className="h-11 w-11 rounded-full bg-sage-200 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{t.displayName}</p>
                      <p className="truncate text-xs text-ink-muted">{t.languages.map(languageLabel).slice(0, 3).join(", ")}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-ink-faint" />
                  </Link>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-sage-50 p-3 text-center dark:bg-white/5">
                <div><p className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">24k+</p><p className="text-[11px] text-ink-muted">sessions</p></div>
                <div><p className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">4.8★</p><p className="text-[11px] text-ink-muted">avg rating</p></div>
                <div><p className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">8</p><p className="text-[11px] text-ink-muted">countries</p></div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Concern categories */}
      <section className="it-container py-14">
        <SectionHeading eyebrow="Browse by concern" title="What would you like support with?" subtitle="Therapy specialties, not diagnoses. Not every therapist supports every concern — we'll help you find the right fit." />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CONCERNS.map((c) => (
            <button key={c.id} onClick={() => navigate(`/therapists?concern=${c.id}`)} className="group flex items-center justify-between gap-2 rounded-2xl border border-[color:var(--border)] bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-soft dark:bg-white/5">
              <span className="text-sm font-medium">{c.label}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-forest" />
            </button>
          ))}
        </div>
      </section>

      {/* Featured therapists */}
      <section className="surface-2 py-14">
        <div className="it-container">
          <SectionHeading eyebrow="Credential-reviewed" title="Featured verified therapists" action={<Link to="/therapists"><Button variant="outline">View all</Button></Link>} />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED.map((t) => <TherapistCard key={t.id} t={t} />)}
          </div>
        </div>
      </section>

      {/* Find by language */}
      <section className="it-container py-14">
        <SectionHeading eyebrow="Speak freely" title="Find therapists by language" subtitle="Therapy is easier in the language you dream in." center />
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {LANGUAGES.map((l) => (
            <button key={l.code} onClick={() => navigate(`/therapists?lang=${l.code}`)} className="rounded-full border border-[color:var(--border)] bg-white px-4 py-2 text-sm font-medium transition-colors hover:border-forest/40 hover:bg-sage-50 dark:bg-white/5">
              <LangIcon className="mr-1.5 inline h-3.5 w-3.5 text-forest-400" />
              {l.label}{l.nativeLabel && <span className="ml-1.5 font-indic text-ink-muted">{l.nativeLabel}</span>}
            </button>
          ))}
        </div>
      </section>

      {/* NRI + India support */}
      <section className="it-container grid gap-5 py-8 lg:grid-cols-2">
        <Card className="overflow-hidden p-7">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-200 text-forest-700"><Plane className="h-6 w-6" /></span>
          <h3 className="mt-4 font-heading text-xl font-bold">Support for NRIs</h3>
          <p className="mt-2 text-ink-muted">Homesickness, cultural adjustment, visa and immigration stress, long-distance family, raising children between two worlds — with therapists who've supported the diaspora.</p>
          <ul className="mt-4 space-y-2 text-sm">
            {["Evening & weekend slots across timezones", "Therapists experienced with the diaspora", "Billing in your local currency"].map((x) => (
              <li key={x} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-forest" />{x}</li>
            ))}
          </ul>
          <Button variant="outline" className="mt-5" onClick={() => navigate("/therapists?concern=nri")}>Explore NRI support</Button>
        </Card>
        <Card className="overflow-hidden p-7">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-200 text-forest-700"><HomeIcon className="h-6 w-6" /></span>
          <h3 className="mt-4 font-heading text-xl font-bold">Support for those in India</h3>
          <p className="mt-2 text-ink-muted">Work stress, relationships, family expectations, life transitions — private, judgment-free care from qualified Indian professionals, wherever you are in the country.</p>
          <ul className="mt-4 space-y-2 text-sm">
            {["Confidential online sessions", "Regional language options", "Transparent, upfront pricing"].map((x) => (
              <li key={x} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-forest" />{x}</li>
            ))}
          </ul>
          <Button variant="outline" className="mt-5" onClick={() => navigate("/therapists")}>Find a therapist</Button>
        </Card>
      </section>

      {/* How it works */}
      <section className="surface-2 py-14">
        <div className="it-container">
          <SectionHeading eyebrow="Simple & transparent" title="How India Therapist works" center />
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {HOW_STEPS.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-white shadow-soft"><s.icon className="h-6 w-6" /></div>
                <div className="mt-2 text-xs font-bold uppercase tracking-wider text-forest-400">Step {i + 1}</div>
                <h3 className="mt-1 font-heading font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-ink-muted">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center"><Link to="/how-it-works"><Button variant="outline">Learn more</Button></Link></div>
        </div>
      </section>

      {/* Trust & verification */}
      <section className="it-container py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Trust & safety" title="Every therapist is credential-reviewed" />
            <p className="mt-4 text-ink-muted">Before a professional appears here, we review their identity, qualifications and professional registration. The verified badge means that review was completed — it does not claim a clinical outcome, and a certificate alone never establishes authorization to practice.</p>
            <ul className="mt-5 space-y-3">
              {[["Identity & qualification review", "Documents checked before listing"], ["Professional registration", "Where applicable, confirmed with the authority"], ["Human final decision", "AI assists; people decide"], ["Ongoing standards", "Renewal reminders and conduct review"]].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><p className="font-medium">{t}</p><p className="text-sm text-ink-muted">{d}</p></div>
                </li>
              ))}
            </ul>
          </div>
          <Card className="p-7">
            <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest/10 text-forest"><ShieldCheck className="h-6 w-6" /></span><div><p className="font-heading font-bold">What the badge means</p><p className="text-sm text-ink-muted">A transparent, demonstration verification.</p></div></div>
            <div className="mt-5 space-y-3 text-sm">
              {["AI extraction is assistance, not proof of authenticity.", "Graduation dates alone don't prove years of experience.", "Final approval always requires human verification.", "Credentials with expiry show renewal reminders."].map((x) => (
                <p key={x} className="flex gap-2 rounded-xl bg-sage-50 p-3 dark:bg-white/5"><CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />{x}</p>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Testimonials */}
      <section className="surface-2 py-14">
        <div className="it-container">
          <SectionHeading eyebrow="In their words" title="What clients say" subtitle="Approved, anonymized feedback from people who found support here." center />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              { t: "Being able to speak in Tamil changed everything. I finally felt understood.", a: "NRI client, Canada" },
              { t: "Booking across timezones was effortless and the reminders kept me on track.", a: "Client, Singapore" },
              { t: "My therapist understood the family dynamics without me having to explain the basics.", a: "Client, India" },
            ].map((x) => (
              <Card key={x.a} className="p-6">
                <Quote className="h-7 w-7 text-sage-400" />
                <p className="mt-3 text-ink-soft dark:text-sage-100">“{x.t}”</p>
                <p className="mt-4 text-sm font-medium text-ink-muted">— {x.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="it-container py-14">
        <SectionHeading eyebrow="Good to know" title="Frequently asked questions" center />
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {FAQS.map((f, i) => (
            <Card key={i} className="overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 p-5 text-left">
                <span className="font-medium">{f.q}</span>
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-ink-muted transition-transform", openFaq === i && "rotate-180")} />
              </button>
              {openFaq === i && <div className="px-5 pb-5 text-sm text-ink-muted">{f.a}</div>}
            </Card>
          ))}
        </div>
      </section>

      {/* Therapist recruitment CTA */}
      <section className="it-container py-8">
        <div className="overflow-hidden rounded-3xl bg-forest px-7 py-10 text-white md:px-12">
          <div className="grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <Badge tone="sage">For professionals</Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold md:text-3xl">Grow your private practice with India Therapist</h2>
              <p className="mt-2 max-w-xl text-sage-200">Reach clients who are looking for exactly your expertise. Set your own availability and fees, manage everything in one place, and let us handle discovery and scheduling.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to="/join-as-therapist"><Button variant="secondary" size="lg">Join as a therapist</Button></Link>
                <Link to="/login"><Button variant="ghost" size="lg" className="text-white hover:bg-white/10">Professional login</Button></Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[["Set your rates", Wallet], ["Own your calendar", Clock], ["Verified profile", ShieldCheck], ["Reach the diaspora", Globe2]].map(([label, Icon]) => {
                const I = Icon as typeof Wallet;
                return <div key={label as string} className="rounded-2xl bg-white/10 p-4"><I className="h-5 w-5 text-sage-200" /><p className="mt-2 text-sm font-medium">{label as string}</p></div>;
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Resources preview */}
      <section className="it-container py-14">
        <SectionHeading eyebrow="Learn" title="Resources & articles" action={<Link to="/resources"><Button variant="outline">All resources</Button></Link>} />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { slug: "first-therapy-session", title: "What to expect in your first therapy session", tag: "Getting started" },
            { slug: "nri-homesickness", title: "Homesickness is real: coping as an NRI", tag: "NRI life" },
            { slug: "talking-to-family", title: "Talking to Indian families about therapy", tag: "Family" },
          ].map((b) => (
            <Link key={b.slug} to={`/blogs/${b.slug}`}>
              <Card hover className="h-full overflow-hidden">
                <div className="h-32 bg-gradient-to-br from-sage-200 to-lavender-200" />
                <div className="p-5">
                  <Badge tone="lavender">{b.tag}</Badge>
                  <h3 className="mt-2 font-heading font-bold leading-snug">{b.title}</h3>
                  <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-forest-600">Read more <ArrowRight className="h-3.5 w-3.5" /></p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="it-container pb-16"><CrisisBanner /></section>
    </div>
  );
}
