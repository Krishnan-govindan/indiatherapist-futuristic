import { Link } from "react-router-dom";
import { CheckCircle2, Info, AlertTriangle, XCircle, X, LifeBuoy, HeartPulse } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "./ui";

// ---------------------------------------------------------------------------
// Logo
// ---------------------------------------------------------------------------
export function Logo({ compact, onDark }: { compact?: boolean; onDark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 focus-ring rounded-lg" aria-label="India Therapist home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-sage-200 shadow-soft">
        <HeartPulse className="h-5 w-5" />
      </span>
      {!compact && (
        <span className={cn("font-heading text-lg font-extrabold tracking-tight", onDark ? "text-white" : "text-forest-700 dark:text-sage-100")}>
          India<span className="text-forest-400">Therapist</span>
        </span>
      )}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Demonstration ribbon (spec §2, §5 — never represent simulation as genuine)
// ---------------------------------------------------------------------------
export function DemoRibbon() {
  return (
    <div className="bg-forest-800 px-4 py-1.5 text-center text-xs font-medium text-sage-200">
      Demonstration environment · All therapists, bookings, payments &amp; verification are simulated with mock data.
    </div>
  );
}

// ---------------------------------------------------------------------------
// Crisis support banner (spec §31, §36)
// ---------------------------------------------------------------------------
export function CrisisBanner({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-2xl border border-lavender-200 bg-lavender-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-lavender/20 dark:bg-lavender/10", className)}>
      <div className="flex items-start gap-3">
        <LifeBuoy className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" />
        <p className="text-sm text-ink-soft dark:text-sage-100">
          <strong className="font-semibold">India Therapist is not an emergency service.</strong> If you or someone else is in immediate danger, please contact local emergency services.
        </p>
      </div>
      <Link to="/urgent-help" className="shrink-0">
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-sm font-medium text-white hover:bg-forest-600">
          Get urgent help
        </span>
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Toasts (reads store)
// ---------------------------------------------------------------------------
const toastIcon = { success: CheckCircle2, info: Info, warning: AlertTriangle, error: XCircle };
const toastTone = {
  success: "border-success/30 bg-success-soft text-success",
  info: "border-info/30 bg-info-soft text-info",
  warning: "border-warning/30 bg-warning-soft text-warning",
  error: "border-danger/30 bg-danger-soft text-danger",
};

export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((t) => {
        const Icon = toastIcon[t.variant];
        return (
          <div key={t.id} className={cn("pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lift animate-slide-up dark:bg-[#122623]", toastTone[t.variant])}>
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink dark:text-sage-50">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs text-ink-muted">{t.description}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-ink-muted hover:text-ink" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
