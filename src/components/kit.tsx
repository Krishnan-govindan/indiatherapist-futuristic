import React from "react";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { Card, cn } from "./ui";

export function PageTitle({ title, subtitle, actions }: { title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, delta, icon: Icon, tone = "forest", hint }: { label: string; value: React.ReactNode; delta?: number; icon?: LucideIcon; tone?: "forest" | "lavender" | "sage" | "warning"; hint?: string }) {
  const toneBg = { forest: "bg-forest/10 text-forest", lavender: "bg-lavender/20 text-forest-700", sage: "bg-sage-100 text-forest-700", warning: "bg-warning-soft text-warning" }[tone];
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-ink-muted">{label}</p>
          <p className="mt-1.5 font-heading text-2xl font-bold">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
        </div>
        {Icon && <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", toneBg)}><Icon className="h-5 w-5" /></span>}
      </div>
      {delta !== undefined && (
        <div className={cn("mt-2 inline-flex items-center gap-1 text-xs font-medium", delta >= 0 ? "text-success" : "text-danger")}>
          {delta >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          {Math.abs(delta)}% vs last period
        </div>
      )}
    </Card>
  );
}

// --- Simple SVG charts (no external dependency) -----------------------------
export function BarChart({ data, height = 180, formatValue }: { data: { label: string; value: number }[]; height?: number; formatValue?: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="w-full">
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[10px] font-medium text-ink-muted">{formatValue ? formatValue(d.value) : d.value}</span>
            <div className="w-full rounded-t-lg bg-forest/80 transition-all hover:bg-forest" style={{ height: `${(d.value / max) * (height - 28)}px` }} title={`${d.label}: ${d.value}`} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {data.map((d, i) => <span key={i} className="flex-1 truncate text-center text-[10px] text-ink-muted">{d.label}</span>)}
      </div>
    </div>
  );
}

export function LineChart({ data, height = 180, formatValue }: { data: { label: string; value: number }[]; height?: number; formatValue?: (n: number) => string }) {
  const w = 600;
  const pad = 10;
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const range = max - min || 1;
  const pts = data.map((d, i) => {
    const x = pad + (i / Math.max(1, data.length - 1)) * (w - pad * 2);
    const y = height - pad - ((d.value - min) / range) * (height - pad * 2);
    return [x, y];
  });
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${path} L${pts[pts.length - 1][0].toFixed(1)},${height - pad} L${pts[0][0].toFixed(1)},${height - pad} Z`;
  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none">
        <defs>
          <linearGradient id="itline" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#215B50" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#215B50" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#itline)" />
        <path d={path} fill="none" stroke="#215B50" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3" fill="#215B50" />)}
      </svg>
      <div className="mt-2 flex justify-between text-[10px] text-ink-muted">
        {data.map((d, i) => <span key={i}>{d.label}</span>)}
      </div>
    </div>
  );
}

export function Donut({ segments, size = 160 }: { segments: { label: string; value: number; color: string }[]; size?: number }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const r = size / 2 - 14;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {segments.map((s, i) => {
            const len = (s.value / total) * c;
            const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />;
            offset += len;
            return el;
          })}
        </g>
      </svg>
      <div className="space-y-1.5">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
            <span className="text-ink-muted">{s.label}</span>
            <span className="font-semibold">{Math.round((s.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Data table -------------------------------------------------------------
export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
  hideOnMobile?: boolean;
}

export function DataTable<T extends { id?: string }>({ columns, rows, onRowClick, empty }: { columns: Column<T>[]; rows: T[]; onRowClick?: (row: T) => void; empty?: React.ReactNode }) {
  if (rows.length === 0 && empty) return <>{empty}</>;
  return (
    <div className="scroll-area overflow-x-auto rounded-2xl border border-[color:var(--border)]">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="surface-2 border-b border-[color:var(--border)] text-left">
            {columns.map((c) => (
              <th key={c.key} className={cn("px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-muted", c.hideOnMobile && "hidden md:table-cell", c.className)}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} onClick={() => onRowClick?.(row)} className={cn("border-b border-[color:var(--border)] last:border-0 transition-colors", onRowClick && "cursor-pointer hover:bg-sage-50 dark:hover:bg-white/5")}>
              {columns.map((c) => (
                <td key={c.key} className={cn("px-4 py-3 align-middle", c.hideOnMobile && "hidden md:table-cell", c.className)}>{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="text-right text-sm font-medium">{children}</span>
    </div>
  );
}

export function CardSection({ title, action, children, className }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h3 className="font-heading font-bold">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}
