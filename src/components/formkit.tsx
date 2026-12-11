import { useRef, useState, useEffect } from "react";
import { Eye, EyeOff, Check, Upload, FileText, X, Trash2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button, cn } from "./ui";

// ---------------------------------------------------------------------------
// OTP input (spec §8, §36)
// ---------------------------------------------------------------------------
export function OTPInput({ length = 6, value, onChange }: { length?: number; value: string; onChange: (v: string) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = value.padEnd(length).slice(0, length).split("");

  const setChar = (i: number, c: string) => {
    const next = value.split("");
    next[i] = c;
    onChange(next.join("").slice(0, length));
    if (c && i < length - 1) refs.current[i + 1]?.focus();
  };

  return (
    <div className="flex gap-2">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          inputMode="numeric"
          maxLength={1}
          value={chars[i]?.trim() ?? ""}
          onChange={(e) => setChar(i, e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => { if (e.key === "Backspace" && !chars[i]?.trim() && i > 0) refs.current[i - 1]?.focus(); }}
          className="h-14 w-full rounded-xl border border-[color:var(--border)] bg-white text-center font-heading text-xl font-bold focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 dark:bg-white/5"
          aria-label={`Digit ${i + 1}`}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Password input with strength guidance (spec §8)
// ---------------------------------------------------------------------------
export function PasswordInput({ value, onChange, placeholder = "Create a password", showStrength }: { value: string; onChange: (v: string) => void; placeholder?: string; showStrength?: boolean }) {
  const [show, setShow] = useState(false);
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(value)).length;
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  const colors = ["bg-ink/20", "bg-danger", "bg-warning", "bg-info", "bg-success"];
  return (
    <div>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[color:var(--border)] bg-white px-3.5 py-2.5 pr-11 text-sm focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 dark:bg-white/5"
        />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
        </button>
      </div>
      {showStrength && value.length > 0 && (
        <div className="mt-2">
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((i) => <div key={i} className={cn("h-1 flex-1 rounded-full", i < score ? colors[score] : "bg-ink/10 dark:bg-white/10")} />)}
          </div>
          <p className="mt-1 text-xs text-ink-muted">{labels[score]} · use 8+ characters with a number and symbol</p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Consent checkbox (spec §8, §30)
// ---------------------------------------------------------------------------
export function ConsentCheckbox({ checked, onChange, children, required }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5">
      <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors", checked ? "border-forest bg-forest text-white" : "border-[color:var(--border)] bg-white dark:bg-white/5")}>
        {checked && <Check className="h-3.5 w-3.5" />}
      </button>
      <span className="text-sm text-ink-soft dark:text-sage-100">{children}{required && <span className="text-danger"> *</span>}</span>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Simulated Google account picker (spec §8)
// ---------------------------------------------------------------------------
export function GooglePicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (acc: { name: string; email: string }) => void }) {
  if (!open) return null;
  const accounts = [
    { name: "Ananya Krishnan", email: "ananya.k@gmail.com" },
    { name: "Priya Sharma", email: "priya.sharma@gmail.com" },
  ];
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift dark:bg-[#122623]">
        <p className="text-center text-sm font-medium text-ink-muted">Choose an account (simulated)</p>
        <p className="mt-1 text-center text-xs text-ink-faint">to continue to India Therapist</p>
        <div className="mt-4 space-y-1">
          {accounts.map((a) => (
            <button key={a.email} onClick={() => onPick(a)} className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-sage-50 dark:hover:bg-white/5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-sm font-bold text-white">{a.name[0]}</span>
              <span><span className="block text-sm font-medium">{a.name}</span><span className="block text-xs text-ink-muted">{a.email}</span></span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-ink-faint">This is a simulated Google sign-in for demonstration. No real Google account is used.</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Document upload (mock) (spec §20 step 4, §36)
// ---------------------------------------------------------------------------
export interface MockDoc { id: string; name: string; sizeKb: number; progress: number; }

export function DocumentUpload({ label, hint, docs, onChange, accept = "PDF, JPG, PNG · up to 10 MB" }: { label: string; hint?: string; docs: MockDoc[]; onChange: (d: MockDoc[]) => void; accept?: string }) {
  const simulateUpload = () => {
    const id = `d_${Date.now()}`;
    const doc: MockDoc = { id, name: `sample-${label.toLowerCase().replace(/\s+/g, "-")}.pdf`, sizeKb: Math.round(200 + Math.random() * 1200), progress: 100 };
    onChange([...docs, doc]);
  };
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{label}</p>
        <span className="text-xs text-ink-faint">{accept}</span>
      </div>
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
      <div className="mt-2 space-y-2">
        {docs.map((d) => (
          <div key={d.id} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-3">
            <FileText className="h-5 w-5 shrink-0 text-forest" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{d.name}</p>
              {d.progress < 100 ? (
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-ink/10"><div className="h-full bg-forest transition-all" style={{ width: `${d.progress}%` }} /></div>
              ) : (
                <p className="text-xs text-ink-muted">{(d.sizeKb / 1024).toFixed(1)} MB · uploaded</p>
              )}
            </div>
            <button onClick={() => onChange(docs.filter((x) => x.id !== d.id))} className="text-ink-muted hover:text-danger" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button onClick={simulateUpload} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[color:var(--border)] p-4 text-sm text-ink-muted hover:border-forest/40 hover:text-forest">
          <Upload className="h-4 w-4" /> Add sample document
        </button>
      </div>
      <p className="mt-1 text-[11px] text-ink-faint">Use sample documents only. No real sensitive documents are stored.</p>
    </div>
  );
}
