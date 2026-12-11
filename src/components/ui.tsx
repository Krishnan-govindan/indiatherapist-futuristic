import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Check, ChevronDown, Loader2, Star, X } from "lucide-react";

export const cn = (...a: Parameters<typeof clsx>) => clsx(...a);

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------
type BtnVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "subtle";
type BtnSize = "sm" | "md" | "lg" | "icon";

const btnBase =
  "inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all focus-ring disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-forest text-white hover:bg-forest-600 active:bg-forest-700 shadow-soft",
  secondary: "bg-sage-200 text-forest-700 hover:bg-sage-300",
  outline: "border border-forest/25 text-forest-700 hover:bg-sage-50 dark:text-sage-200 dark:hover:bg-white/5",
  ghost: "text-ink-soft hover:bg-ink/5 dark:text-sage-100 dark:hover:bg-white/5",
  danger: "bg-danger text-white hover:brightness-110",
  subtle: "bg-white text-ink-soft border border-[color:var(--border)] hover:bg-sage-50 dark:bg-white/5 dark:text-sage-100",
};
const btnSizes: Record<BtnSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10 p-0",
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: BtnSize;
  loading?: boolean;
}) {
  return (
    <button className={cn(btnBase, btnVariants[variant], btnSizes[size], className)} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Badge / Chip / StatusIndicator
// ---------------------------------------------------------------------------
type Tone = "neutral" | "forest" | "sage" | "lavender" | "success" | "warning" | "danger" | "info";
const toneMap: Record<Tone, string> = {
  neutral: "bg-ink/8 text-ink-soft dark:bg-white/10 dark:text-sage-100",
  forest: "bg-forest/10 text-forest-700 dark:bg-forest/20 dark:text-sage-200",
  sage: "bg-sage-100 text-forest-700",
  lavender: "bg-lavender-100 text-forest-700 dark:bg-lavender/20 dark:text-lavender-200",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", toneMap[tone], className)}>{children}</span>;
}

export function Chip({ children, onRemove, active, onClick }: { children: React.ReactNode; onRemove?: () => void; active?: boolean; onClick?: () => void }) {
  return (
    <span
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors",
        onClick && "cursor-pointer",
        active ? "border-forest bg-forest text-white" : "border-[color:var(--border)] bg-white text-ink-soft hover:border-forest/40 dark:bg-white/5 dark:text-sage-100"
      )}
    >
      {children}
      {onRemove && (
        <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="rounded-full hover:bg-black/10" aria-label="Remove">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </span>
  );
}

const statusTone: Record<string, Tone> = {
  // generic status → tone
  paid: "success", available: "success", approved: "success", published: "success", completed: "success", resolved: "success", pass: "success",
  pending: "warning", processing: "info", upcoming: "info", submitted: "info", in_progress: "info", automated_screening: "info", warn: "warning",
  failed: "danger", rejected: "danger", cancelled: "danger", removed: "danger", fail: "danger", escalated: "danger", on_hold: "warning", no_show_client: "danger", no_show_therapist: "danger",
  refunded: "lavender", partially_refunded: "lavender", rescheduled: "lavender", open: "neutral",
  human_review_required: "warning", additional_documents_required: "warning", registration_expired: "danger", temporarily_suspended: "danger",
};

export function StatusIndicator({ status, label }: { status: string; label?: string }) {
  const tone = statusTone[status] ?? "neutral";
  const dot: Record<Tone, string> = {
    neutral: "bg-ink-faint", forest: "bg-forest", sage: "bg-sage-400", lavender: "bg-lavender-300",
    success: "bg-success", warning: "bg-warning", danger: "bg-danger", info: "bg-info",
  };
  return (
    <Badge tone={tone}>
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[tone])} />
      {label ?? status.replace(/_/g, " ")}
    </Badge>
  );
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------
export function Card({ className, children, hover, ...props }: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div className={cn("card", hover && "transition-shadow hover:shadow-card", className)} {...props}>
      {children}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center, action }: { eyebrow?: string; title: React.ReactNode; subtitle?: React.ReactNode; center?: boolean; action?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2 md:flex-row md:items-end md:justify-between", center && "items-center text-center md:flex-col")}>
      <div className={cn(center && "mx-auto max-w-2xl")}>
        {eyebrow && <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-forest-400">{eyebrow}</div>}
        <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 text-ink-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Form fields
// ---------------------------------------------------------------------------
export function Field({ label, hint, error, required, children, htmlFor, className }: { label?: string; hint?: string; error?: string; required?: boolean; children: React.ReactNode; htmlFor?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-ink-soft dark:text-sage-100">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-[color:var(--border)] bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 dark:bg-white/5 dark:text-sage-50";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  ({ className, invalid, ...props }, ref) => <input ref={ref} className={cn(inputCls, invalid && "border-danger focus:ring-danger/20", className)} {...props} />
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn(inputCls, "min-h-[100px] resize-y", className)} {...props} />
);
Textarea.displayName = "Textarea";

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(inputCls, "appearance-none pr-10", className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
    </div>
  );
}

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: React.ReactNode; disabled?: boolean }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-2.5 text-sm", disabled && "opacity-50")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors focus-ring",
          checked ? "border-forest bg-forest text-white" : "border-[color:var(--border)] bg-white dark:bg-white/5"
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" />}
      </button>
      {label && <span className="text-ink-soft dark:text-sage-100">{label}</span>}
    </label>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 rounded-full transition-colors focus-ring", checked ? "bg-forest" : "bg-ink/20 dark:bg-white/20")}
      >
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
      </button>
      {label && <span className="text-ink-soft dark:text-sage-100">{label}</span>}
    </label>
  );
}

export function RadioGroup<T extends string>({ value, onChange, options, columns = 1 }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode; hint?: string }[]; columns?: number }) {
  return (
    <div className={cn("grid gap-2", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3")}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-all focus-ring",
            value === o.value ? "border-forest bg-sage-50 dark:bg-forest/10" : "border-[color:var(--border)] hover:border-forest/40"
          )}
        >
          <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", value === o.value ? "border-forest" : "border-ink-faint")}>
            {value === o.value && <span className="h-2.5 w-2.5 rounded-full bg-forest" />}
          </span>
          <span>
            <span className="font-medium text-ink dark:text-sage-50">{o.label}</span>
            {o.hint && <span className="mt-0.5 block text-xs text-ink-muted">{o.hint}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Avatar & Rating
// ---------------------------------------------------------------------------
export function Avatar({ src, name, size = 44, className }: { src?: string; name: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name.replace(/^(Dr\.?|Prof\.?)\s+/i, "").split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join("");
  return (
    <div
      className={cn("relative overflow-hidden rounded-full bg-sage-200 text-forest-700", className)}
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        <img src={src} alt={name} width={size} height={size} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-heading font-semibold" style={{ fontSize: size * 0.38 }}>
          {initials}
        </span>
      )}
    </div>
  );
}

export function RatingStars({ value, count, size = 14, showNew }: { value: number; count?: number; size?: number; showNew?: boolean }) {
  if (showNew || value === 0) {
    return <Badge tone="lavender">New to India Therapist</Badge>;
  }
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex" aria-label={`Rated ${value} of 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} style={{ width: size, height: size }} className={cn(i <= Math.round(value) ? "fill-warning text-warning" : "fill-none text-ink-faint")} />
        ))}
      </div>
      <span className="text-sm font-semibold text-ink dark:text-sage-50">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-xs text-ink-muted">({count})</span>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Progress & Steps
// ---------------------------------------------------------------------------
export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-ink/10 dark:bg-white/10", className)}>
      <div className="h-full rounded-full bg-forest transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function StepProgress({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <React.Fragment key={s}>
            <div className="flex shrink-0 items-center gap-2">
              <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold", done ? "bg-forest text-white" : active ? "border-2 border-forest text-forest" : "border border-[color:var(--border)] text-ink-faint")}>
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={cn("hidden whitespace-nowrap text-sm sm:inline", active ? "font-semibold text-forest-700 dark:text-sage-200" : "text-ink-muted")}>{s}</span>
            </div>
            {i < steps.length - 1 && <div className={cn("h-px w-5 shrink-0 sm:w-8", done ? "bg-forest" : "bg-[color:var(--border)]")} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tabs
// ---------------------------------------------------------------------------
export function Tabs({ tabs, value, onChange }: { tabs: { value: string; label: React.ReactNode; count?: number }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto no-scrollbar border-b border-[color:var(--border)]">
      {tabs.map((t) => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
            value === t.value ? "text-forest-700 dark:text-sage-200" : "text-ink-muted hover:text-ink"
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 rounded-full bg-ink/8 px-1.5 py-0.5 text-xs dark:bg-white/10">{t.count}</span>}
          {value === t.value && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-forest" />}
        </button>
      ))}
    </div>
  );
}

export function SegmentedControl<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode }[] }) {
  return (
    <div className="inline-flex rounded-xl border border-[color:var(--border)] bg-white p-1 dark:bg-white/5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn("rounded-lg px-3 py-1.5 text-sm font-medium transition-colors", value === o.value ? "bg-forest text-white" : "text-ink-muted hover:text-ink")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Modal / BottomSheet / Confirm
// ---------------------------------------------------------------------------
export function Modal({ open, onClose, title, children, size = "md" }: { open: boolean; onClose: () => void; title?: React.ReactNode; children: React.ReactNode; size?: "sm" | "md" | "lg" | "xl" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  const widths = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div ref={ref} className={cn("relative z-10 w-full animate-slide-up rounded-t-3xl bg-white p-5 shadow-lift dark:bg-[#122623] sm:rounded-3xl sm:p-6", widths[size])}>
        {title && (
          <div className="mb-4 flex items-start justify-between gap-4">
            <h3 className="text-lg font-bold">{title}</h3>
            <button onClick={onClose} className="rounded-lg p-1.5 text-ink-muted hover:bg-ink/5" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="scroll-area max-h-[75vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = "Confirm", tone = "primary", reasonPrompt }: { open: boolean; onClose: () => void; onConfirm: (reason?: string) => void; title: string; description?: React.ReactNode; confirmLabel?: string; tone?: "primary" | "danger"; reasonPrompt?: string }) {
  const [reason, setReason] = useState("");
  useEffect(() => { if (open) setReason(""); }, [open]);
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      {description && <div className="text-sm text-ink-muted">{description}</div>}
      {reasonPrompt && (
        <div className="mt-3">
          <Field label={reasonPrompt}>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Add a short note (optional)…" />
          </Field>
        </div>
      )}
      <div className="mt-5 flex gap-2">
        <Button variant="subtle" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button variant={tone === "danger" ? "danger" : "primary"} className="flex-1" onClick={() => { onConfirm(reason || undefined); onClose(); }}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// States: Empty / Error / Skeleton
// ---------------------------------------------------------------------------
export function EmptyState({ icon: Icon, title, description, action }: { icon?: React.ElementType; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[color:var(--border)] px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry, title = "Something went wrong", description = "We couldn't load this (simulated network error)." }: { onRetry?: () => void; title?: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-danger/20 bg-danger-soft/40 px-6 py-12 text-center">
      <h3 className="text-lg font-semibold text-danger">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{description}</p>
      {onRetry && <Button variant="outline" className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
        {label}
      </span>
    </span>
  );
}

export function Divider({ label, className }: { label?: string; className?: string }) {
  if (!label) return <hr className={cn("border-[color:var(--border)]", className)} />;
  return (
    <div className="flex items-center gap-3 text-xs text-ink-muted">
      <hr className="flex-1 border-[color:var(--border)]" />
      {label}
      <hr className="flex-1 border-[color:var(--border)]" />
    </div>
  );
}
