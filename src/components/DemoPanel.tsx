import { useNavigate } from "react-router-dom";
import { FlaskConical, Settings2, RotateCcw, X, Moon, Sun } from "lucide-react";
import { useStore } from "@/lib/store";
import type { UserRole, PaymentScenario } from "@/lib/types";
import { COUNTRIES, CURRENCIES } from "@/lib/taxonomy";
import { Button, Select, Field, cn, SegmentedControl, Badge } from "./ui";
import { TimezoneSelect } from "./region";

const ROLE_ROUTES: Record<UserRole, string> = {
  guest: "/",
  client: "/client/home",
  therapist_applicant: "/professional/application-status",
  therapist: "/professional/dashboard",
  support_admin: "/admin/dashboard",
  verification_admin: "/admin/verification",
  finance_admin: "/admin/payments",
  super_admin: "/admin/dashboard",
};

const ROLE_LABELS: Record<UserRole, string> = {
  guest: "Guest visitor",
  client: "Registered client",
  therapist_applicant: "Therapist applicant",
  therapist: "Approved therapist",
  support_admin: "Support admin",
  verification_admin: "Verification admin",
  finance_admin: "Finance admin",
  super_admin: "Super admin",
};

const PAYMENT_SCENARIOS: { value: PaymentScenario; label: string }[] = [
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
  { value: "pending", label: "Pending" },
  { value: "cancelled", label: "Cancelled" },
  { value: "booking_pending", label: "Booking pending" },
];

export function DemoPanel() {
  const navigate = useNavigate();
  const { role, setRole, theme, toggleTheme, country, setCountry, currency, setCurrency, timezone, setTimezone, paymentScenario, setPaymentScenario, demoPanelOpen, setDemoPanel, resetDemo } = useStore();

  const switchRole = (r: UserRole) => {
    setRole(r);
    navigate(ROLE_ROUTES[r]);
    setDemoPanel(false);
  };

  return (
    <>
      {!demoPanelOpen && (
        <button
          onClick={() => setDemoPanel(true)}
          className="fixed bottom-4 left-4 z-[70] flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-lift transition-transform hover:scale-[1.03]"
        >
          <FlaskConical className="h-4 w-4" />
          Demo controls
        </button>
      )}

      {demoPanelOpen && (
        <div className="fixed inset-0 z-[75] sm:inset-auto sm:bottom-4 sm:left-4">
          <div className="absolute inset-0 bg-ink/30 sm:hidden" onClick={() => setDemoPanel(false)} />
          <div className="scroll-area absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift dark:bg-[#122623] sm:static sm:w-[340px] sm:rounded-3xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-forest" />
                <h3 className="font-heading font-bold">Demo controls</h3>
              </div>
              <button onClick={() => setDemoPanel(false)} className="rounded-lg p-1.5 text-ink-muted hover:bg-ink/5" aria-label="Close demo controls">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-xs text-ink-muted">
              Development-only panel to inspect every role and state without real accounts. Simulated frontend permissions are not real security controls.
            </p>

            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">View as role</span>
                  <Badge tone="forest">{ROLE_LABELS[role]}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(ROLE_ROUTES) as UserRole[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => switchRole(r)}
                      className={cn(
                        "rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors",
                        role === r ? "border-forest bg-sage-50 text-forest-700 dark:bg-forest/10" : "border-[color:var(--border)] text-ink-muted hover:border-forest/40"
                      )}
                    >
                      {ROLE_LABELS[r]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Country">
                  <Select value={country} onChange={(e) => setCountry(e.target.value)}>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Currency">
                  <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.code}</option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label="Timezone" hint="Drives every appointment date & time across the app.">
                <TimezoneSelect value={timezone} onChange={(tz) => setTimezone(tz, true)} compact />
              </Field>

              <Field label="Payment scenario" hint="Controls the simulated checkout outcome.">
                <Select value={paymentScenario} onChange={(e) => setPaymentScenario(e.target.value as PaymentScenario)}>
                  {PAYMENT_SCENARIOS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </Select>
              </Field>

              <div className="flex items-center justify-between rounded-xl border border-[color:var(--border)] p-3">
                <span className="text-sm font-medium">Theme</span>
                <SegmentedControl
                  value={theme}
                  onChange={() => toggleTheme()}
                  options={[
                    { value: "light", label: <Sun className="h-4 w-4" /> },
                    { value: "dark", label: <Moon className="h-4 w-4" /> },
                  ]}
                />
              </div>

              <Button variant="outline" className="w-full" onClick={resetDemo}>
                <RotateCcw className="h-4 w-4" />
                Reset demo data
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
