import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
  Bell,
  Search,
  type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { COUNTRIES, CURRENCIES, countryByCode } from "@/lib/taxonomy";
import { Logo, DemoRibbon } from "./common";
import { Avatar, Badge, Button, cn } from "./ui";

// ---------------------------------------------------------------------------
// Country / currency selector
// ---------------------------------------------------------------------------
export function CountryCurrency({ compact }: { compact?: boolean }) {
  const { country, setCountry, currency, setCurrency } = useStore();
  const [open, setOpen] = useState(false);
  const c = countryByCode(country);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-xl border border-[color:var(--border)] px-3 py-2 text-sm hover:border-forest/40 focus-ring">
        <span>{c?.flag}</span>
        {!compact && <span className="font-medium">{country}</span>}
        <span className="text-ink-muted">·</span>
        <span className="font-medium">{currency}</span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[color:var(--border)] bg-white p-3 shadow-lift dark:bg-[#122623]">
            <label className="text-xs font-medium text-ink-muted">Country / region</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--border)] bg-white px-2 py-1.5 text-sm dark:bg-white/5">
              {COUNTRIES.map((o) => <option key={o.code} value={o.code}>{o.flag} {o.name}</option>)}
            </select>
            <label className="mt-3 block text-xs font-medium text-ink-muted">Display currency</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--border)] bg-white px-2 py-1.5 text-sm dark:bg-white/5">
              {CURRENCIES.map((o) => <option key={o.code} value={o.code}>{o.code} — {o.name}</option>)}
            </select>
            <p className="mt-2 text-[11px] text-ink-muted">Conversions are estimates; final billing currency is shown at checkout.</p>
          </div>
        </>
      )}
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useStore();
  return (
    <button onClick={toggleTheme} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--border)] text-ink-muted hover:border-forest/40 focus-ring" aria-label="Toggle theme">
      {theme === "light" ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Public header + footer
// ---------------------------------------------------------------------------
const PUBLIC_NAV = [
  { to: "/therapists", label: "Find a Therapist" },
  { to: "/services", label: "Therapy Services" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/join-as-therapist", label: "For Therapists" },
  { to: "/resources", label: "Resources" },
];

function PublicHeader() {
  const [open, setOpen] = useState(false);
  const { authed, role } = useStore();
  return (
    <header className="sticky top-0 z-50 border-b border-[color:var(--border)] bg-[color:var(--page)]/85 backdrop-blur">
      <div className="it-container flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cn("rounded-lg px-3 py-2 text-sm font-medium transition-colors", isActive ? "text-forest-700 dark:text-sage-200" : "text-ink-soft hover:text-forest-600 dark:text-sage-100")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <CountryCurrency />
          <ThemeToggle />
          {authed && role === "client" ? (
            <Link to="/client/home"><Button size="sm">My dashboard</Button></Link>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost" size="sm">Login</Button></Link>
              <Link to="/register"><Button size="sm">Get Started</Button></Link>
            </>
          )}
        </div>
        <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-[82%] max-w-sm bg-white p-5 shadow-lift dark:bg-[#122623]">
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-6 w-6" /></button>
            </div>
            <nav className="mt-6 flex flex-col gap-1">
              {PUBLIC_NAV.map((n) => (
                <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium hover:bg-sage-50 dark:hover:bg-white/5">{n.label}</NavLink>
              ))}
            </nav>
            <div className="mt-4 flex items-center gap-2">
              <CountryCurrency />
              <ThemeToggle />
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Link to="/login" onClick={() => setOpen(false)}><Button variant="outline" className="w-full">Login</Button></Link>
              <Link to="/register" onClick={() => setOpen(false)}><Button className="w-full">Get Started</Button></Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

const FOOTER_COLS = [
  { title: "Discover", links: [["Find a therapist", "/therapists"], ["Therapy services", "/services"], ["Guided matching", "/client/matching"], ["How it works", "/how-it-works"]] },
  { title: "For therapists", links: [["Join as a therapist", "/join-as-therapist"], ["Professional login", "/login"], ["Application status", "/professional/application-status"]] },
  { title: "Company", links: [["About us", "/about"], ["Resources & blog", "/resources"], ["Admin portal (demo)", "/admin/dashboard"]] },
  { title: "Legal", links: [["Privacy Policy", "/privacy"], ["Terms of Service", "/terms"], ["Cancellation policy", "/cancellation-policy"], ["Urgent help", "/urgent-help"]] },
];

function PublicFooter() {
  return (
    <footer className="mt-20 border-t border-[color:var(--border)] bg-forest-800 text-sage-100">
      <div className="it-container py-12">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-1">
            <Logo onDark />
            <p className="mt-3 text-sm text-sage-200/80">Culturally-aware mental health support for Indians and NRIs worldwide.</p>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.title}>
              <h4 className="font-heading text-sm font-semibold text-white">{col.title}</h4>
              <ul className="mt-3 space-y-2">
                {col.links.map(([label, to]) => (
                  <li key={to}><Link to={to} className="text-sm text-sage-200/80 hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-sage-200/15 bg-forest-900/50 p-4 text-sm text-sage-200/90">
          <strong className="text-white">Not an emergency service.</strong> India Therapist does not provide crisis or emergency care. If you are in immediate danger, contact your local emergency services or a crisis helpline. See <Link to="/urgent-help" className="underline">Urgent help</Link>.
        </div>
        <p className="mt-6 text-xs text-sage-200/60">© 2026 India Therapist (demonstration). Fictional content for product demonstration only — not a real clinical service. No regulatory compliance (HIPAA, GDPR, DPDP) is claimed.</p>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <DemoRibbon />
      <PublicHeader />
      <main className="flex-1"><Outlet /></main>
      <PublicFooter />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard shell (client / therapist / admin)
// ---------------------------------------------------------------------------
export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export function DashboardShell({ nav, bottomNav, brand, accent = "client" }: { nav: NavItem[]; bottomNav: NavItem[]; brand: string; accent?: "client" | "therapist" | "admin" }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { notifications, client } = useStore();
  const unread = notifications.filter((n) => !n.read).length;

  const accentLabel = { client: "Client", therapist: "Therapist", admin: "Admin" }[accent];

  return (
    <div className="flex min-h-screen flex-col bg-[color:var(--page)]">
      <DemoRibbon />
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[color:var(--border)] bg-[color:var(--surface)] lg:flex">
          <div className="flex h-16 items-center border-b border-[color:var(--border)] px-5">
            <Logo />
          </div>
          <div className="px-4 pt-4">
            <Badge tone={accent === "admin" ? "lavender" : "forest"}>{accentLabel} workspace</Badge>
          </div>
          <nav className="scroll-area flex-1 space-y-0.5 overflow-y-auto p-3">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end className={({ isActive }) => cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", isActive ? "bg-forest text-white shadow-soft" : "text-ink-soft hover:bg-sage-50 dark:text-sage-100 dark:hover:bg-white/5")}>
                <n.icon className="h-4.5 w-4.5 shrink-0" />
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-[color:var(--border)] p-3">
            <Link to="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-muted hover:bg-sage-50 dark:hover:bg-white/5">← Back to public site</Link>
          </div>
        </aside>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
            <div className="scroll-area absolute left-0 top-0 h-full w-[78%] max-w-xs overflow-y-auto bg-white p-4 shadow-lift dark:bg-[#122623]">
              <div className="mb-4 flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)}><X className="h-6 w-6" /></button></div>
              <nav className="space-y-0.5">
                {nav.map((n) => (
                  <NavLink key={n.to} to={n.to} end onClick={() => setOpen(false)} className={({ isActive }) => cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium", isActive ? "bg-forest text-white" : "text-ink-soft hover:bg-sage-50 dark:text-sage-100 dark:hover:bg-white/5")}>
                    <n.icon className="h-4.5 w-4.5" />{n.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-[color:var(--border)] bg-[color:var(--surface)]/90 px-4 backdrop-blur lg:px-6">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
              <h1 className="font-heading text-lg font-bold">{brand}</h1>
            </div>
            <div className="flex items-center gap-2">
              {accent === "client" && (
                <button onClick={() => navigate("/client/explore")} className="hidden h-10 items-center gap-2 rounded-xl border border-[color:var(--border)] px-3 text-sm text-ink-muted hover:border-forest/40 sm:flex" aria-label="Search therapists">
                  <Search className="h-4 w-4" /> Search therapists
                </button>
              )}
              <CountryCurrency compact />
              <ThemeToggle />
              <button onClick={() => navigate(accent === "therapist" ? "/professional/notifications" : accent === "admin" ? "/admin/notifications" : "/client/notifications")} className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--border)] text-ink-muted hover:border-forest/40" aria-label="Notifications">
                <Bell className="h-4.5 w-4.5" />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unread}</span>}
              </button>
              <Avatar src={client.avatarUrl} name={accent === "client" ? client.displayName : accentLabel} size={36} />
            </div>
          </header>

          <main className="flex-1 p-4 pb-24 lg:p-6 lg:pb-6"><Outlet /></main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex items-stretch border-t border-[color:var(--border)] bg-[color:var(--surface)]/95 backdrop-blur lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {bottomNav.map((n) => (
          <NavLink key={n.to} to={n.to} end className={({ isActive }) => cn("flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium", isActive ? "text-forest-700 dark:text-sage-200" : "text-ink-muted")}>
            <n.icon className="h-5 w-5" />
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
