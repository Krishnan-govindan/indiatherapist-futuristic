import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, ArrowLeft, Heart, Loader2 } from "lucide-react";
import { Logo } from "@/components/common";
import { Button, Badge, Card, Progress, Chip, RadioGroup, cn } from "@/components/ui";
import { TherapistCard } from "@/components/therapist";
import { useStore } from "@/lib/store";
import { CONCERNS, LANGUAGES, SUPPORT_TYPES, COUNTRIES, countryByCode } from "@/lib/taxonomy";
import { getMatches, type MatchResult } from "@/lib/services";
import type { ClientPreferences } from "@/lib/types";

const STEPS = ["Support", "Concerns", "Preferences", "Logistics", "Your matches"];

export function Onboarding() {
  const navigate = useNavigate();
  const { savePreferences, setRole, country, timezone } = useStore();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  // Suggest the detected/selected timezone, independent of country (spec §3.3)
  const [prefs, setPrefs] = useState<ClientPreferences>({
    supportType: [], concerns: [], preferredLanguages: ["en"], preferredGender: "any",
    sessionFormat: "individual", preferredTimes: [], country, timezone,
    priceRange: [10, 120], priorExperience: undefined, wantsNriExperience: false, completed: false,
  });

  const toggle = <K extends keyof ClientPreferences>(key: K, val: string) => {
    const arr = prefs[key] as unknown as string[];
    setPrefs({ ...prefs, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] } as ClientPreferences);
  };

  const finish = async () => {
    setLoading(true);
    setStep(4);
    const res = await getMatches(prefs, 6);
    setMatches(res);
    setLoading(false);
    savePreferences({ ...prefs, completed: true });
  };

  const next = () => { if (step < 3) setStep(step + 1); else finish(); };
  const skipAll = () => { savePreferences({ ...prefs, completed: true }); setRole("client"); navigate("/client/home"); };

  return (
    <div className="flex min-h-screen flex-col bg-[color:var(--page)]">
      <header className="flex h-16 items-center justify-between border-b border-[color:var(--border)] px-5">
        <Logo />
        <button onClick={skipAll} className="text-sm text-ink-muted hover:text-ink">Skip for now</button>
      </header>

      <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium text-forest-700 dark:text-sage-200">Step {Math.min(step + 1, 5)} of 5</span><span className="text-ink-muted">{STEPS[step]}</span></div>
          <Progress value={((step + 1) / 5) * 100} />
        </div>

        {step === 0 && (
          <div className="animate-slide-up">
            <Badge tone="lavender"><Sparkles className="h-3.5 w-3.5" /> A gentle start</Badge>
            <h1 className="mt-3 font-heading text-3xl font-bold">What kind of support are you looking for?</h1>
            <p className="mt-2 text-ink-muted">There are no wrong answers. You can change these anytime, and you don't need to share anything you're not ready to.</p>
            <div className="mt-6 space-y-2">
              {SUPPORT_TYPES.map((s) => (
                <button key={s} onClick={() => setPrefs({ ...prefs, supportType: [s] })} className={cn("flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition-all", prefs.supportType[0] === s ? "border-forest bg-sage-50 dark:bg-forest/10" : "border-[color:var(--border)] hover:border-forest/40")}>
                  <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border", prefs.supportType[0] === s ? "border-forest" : "border-ink-faint")}>{prefs.supportType[0] === s && <span className="h-2.5 w-2.5 rounded-full bg-forest" />}</span>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="animate-slide-up">
            <h1 className="font-heading text-3xl font-bold">What would you like support with?</h1>
            <p className="mt-2 text-ink-muted">Pick any that apply. This helps us suggest a good fit — we won't ask you to describe anything painful.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {CONCERNS.map((c) => <Chip key={c.id} active={prefs.concerns.includes(c.id)} onClick={() => toggle("concerns", c.id)}>{c.label}</Chip>)}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-slide-up space-y-6">
            <div>
              <h1 className="font-heading text-2xl font-bold">Language & preferences</h1>
              <p className="mt-1 text-ink-muted">Therapy is easier in a language you're comfortable in.</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Preferred therapist language(s)</p>
              <div className="flex flex-wrap gap-2">{LANGUAGES.map((l) => <Chip key={l.code} active={prefs.preferredLanguages.includes(l.code)} onClick={() => toggle("preferredLanguages", l.code)}>{l.label}</Chip>)}</div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Therapist gender (optional)</p>
              <RadioGroup columns={2} value={prefs.preferredGender ?? "any"} onChange={(v) => setPrefs({ ...prefs, preferredGender: v as any })} options={[{ value: "any", label: "No preference" }, { value: "female", label: "Female" }, { value: "male", label: "Male" }, { value: "nonbinary", label: "Non-binary" }]} />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Session format</p>
              <RadioGroup columns={3} value={prefs.sessionFormat} onChange={(v) => setPrefs({ ...prefs, sessionFormat: v as any })} options={[{ value: "individual", label: "Individual" }, { value: "couples", label: "Couples" }, { value: "either", label: "Either" }]} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-slide-up space-y-6">
            <div>
              <h1 className="font-heading text-2xl font-bold">A few logistics</h1>
              <p className="mt-1 text-ink-muted">So we can show times and prices that work for you.</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Preferred session times</p>
              <div className="flex flex-wrap gap-2">{(["morning", "afternoon", "evening"] as const).map((t) => <Chip key={t} active={prefs.preferredTimes.includes(t)} onClick={() => toggle("preferredTimes", t)}>{t[0].toUpperCase() + t.slice(1)}</Chip>)}</div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Budget per session: up to ${prefs.priceRange[1]}</p>
              <input type="range" min={20} max={150} step={5} value={prefs.priceRange[1]} onChange={(e) => setPrefs({ ...prefs, priceRange: [10, Number(e.target.value)] })} className="w-full accent-[#215B50]" />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Have you been to therapy before? (optional)</p>
              <RadioGroup columns={3} value={prefs.priorExperience ?? "none"} onChange={(v) => setPrefs({ ...prefs, priorExperience: v as any })} options={[{ value: "none", label: "First time" }, { value: "some", label: "A little" }, { value: "experienced", label: "Yes" }]} />
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[color:var(--border)] p-4">
              <input type="checkbox" checked={prefs.wantsNriExperience} onChange={(e) => setPrefs({ ...prefs, wantsNriExperience: e.target.checked })} className="h-5 w-5 accent-[#215B50]" />
              <span className="text-sm">I'd prefer a therapist with experience supporting NRIs / the diaspora.</span>
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="animate-slide-up">
            <div className="flex items-center gap-2"><Heart className="h-5 w-5 text-forest" /><h1 className="font-heading text-2xl font-bold">Thank you for sharing</h1></div>
            <p className="mt-2 text-ink-muted">Based on your preferences, here are some therapists you might connect with. This is a transparent suggestion — not a diagnosis or a claim about the clinically "best" therapist.</p>
            {loading ? (
              <div className="mt-10 flex flex-col items-center gap-3 text-ink-muted"><Loader2 className="h-8 w-8 animate-spin text-forest" /><p>Finding thoughtful matches…</p></div>
            ) : (
              <div className="mt-6 space-y-4">
                {matches.map((m) => (
                  <div key={m.therapist.id} className="relative">
                    <div className="absolute -top-2 left-4 z-10"><Badge tone="forest">{m.scorePct}% match</Badge></div>
                    <TherapistCard t={m.therapist} view="list" />
                    {m.reasons.length > 0 && <div className="mt-1 flex flex-wrap gap-1.5 px-1">{m.reasons.map((r) => <span key={r} className="text-xs text-ink-muted">· {r}</span>)}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Nav */}
        <div className="mt-8 flex items-center justify-between">
          {step > 0 && step < 4 ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" /> Back</Button> : <span />}
          {step < 4 ? (
            <div className="flex gap-2">
              {step > 0 && <Button variant="subtle" onClick={next}>Skip</Button>}
              <Button onClick={next}>{step === 3 ? "See my matches" : "Continue"} <ArrowRight className="h-4 w-4" /></Button>
            </div>
          ) : (
            <Button className="ml-auto" size="lg" onClick={() => { setRole("client"); navigate("/client/home"); }}>Go to my dashboard <ArrowRight className="h-4 w-4" /></Button>
          )}
        </div>
      </div>
    </div>
  );
}
