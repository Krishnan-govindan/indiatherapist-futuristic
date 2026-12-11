// ============================================================================
// India Therapist 2.0 — Admin Panel layout (Phase 1.2, spec §4, §5, §9)
// Grouped collapsible sidebar + rich header (global search, date range, display
// timezone, reporting currency, role switcher, notifications, profile) +
// breadcrumbs. Gated behind the simulated admin auth. Does NOT touch the
// client/therapist DashboardShell.
// ============================================================================
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Activity, Inbox, BarChart3, Users, UserCircle, ClipboardList, FileCheck2,
  CalendarClock, CalendarDays, Radio, RefreshCw, XCircle, UserX, AlertTriangle, LifeBuoy,
  Flag, ShieldAlert, Lock, BookOpen, DollarSign, CreditCard, Receipt, Gavel, Wallet,
  BadgeDollarSign, Percent, FileText, Scale, PieChart, Mail, MessageSquare, Smartphone,
  Bell, Megaphone, Tags, Globe, Package, Star, TrendingUp, Share2, FileEdit, Server, Bug,
  Plug, Siren, Workflow, Clock, Flag as FlagIcon, Wrench, UsersRound, KeyRound, CheckSquare,
  History, ScrollText, Database, Settings, Search, Menu, X, ChevronDown, Moon, Sun, LogOut,
  ChevronRight, Shuffle, type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useAdminStore } from "@/lib/adminStore";
import { ADMIN_ROLES, can } from "@/lib/adminData";
import { TimezoneSelect } from "@/components/region";
import { CURRENCIES } from "@/lib/taxonomy";
import { Avatar, Badge, Button, Select, Modal, cn } from "@/components/ui";
import type { PermissionArea } from "@/lib/adminTypes";

interface Item { to: string; label: string; icon: LucideIcon; area?: PermissionArea }
interface Group { label: string; items: Item[] }

const GROUPS: Group[] = [
  { label: "Overview", items: [
    { to: "/admin/dashboard", label: "Command Center", icon: LayoutDashboard },
    { to: "/admin/live-operations", label: "Live Operations", icon: Activity, area: "live_ops" },
    { to: "/admin/action-center", label: "Action Center", icon: Inbox },
    { to: "/admin/analytics", label: "Business Analytics", icon: BarChart3, area: "growth" },
  ] },
  { label: "People", items: [
    { to: "/admin/clients", label: "Clients", icon: UserCircle, area: "clients" },
    { to: "/admin/therapists", label: "Therapists", icon: Users, area: "therapists" },
    { to: "/admin/applications", label: "Applications", icon: ClipboardList, area: "applications" },
    { to: "/admin/verification", label: "Credential Verification", icon: FileCheck2, area: "verification" },
    { to: "/admin/credential-renewals", label: "Credential Renewals", icon: RefreshCw, area: "verification" },
  ] },
  { label: "Appointments", items: [
    { to: "/admin/appointments", label: "All Appointments", icon: CalendarClock, area: "appointments" },
    { to: "/admin/calendar", label: "Appointment Calendar", icon: CalendarDays, area: "appointments" },
    { to: "/admin/live-sessions", label: "Live Sessions", icon: Radio, area: "live_ops" },
    { to: "/admin/rescheduling", label: "Rescheduling", icon: RefreshCw, area: "appointments" },
    { to: "/admin/cancellations", label: "Cancellations", icon: XCircle, area: "appointments" },
    { to: "/admin/no-shows", label: "No-Shows", icon: UserX, area: "appointments" },
    { to: "/admin/session-incidents", label: "Session Incidents", icon: AlertTriangle, area: "live_ops" },
  ] },
  { label: "Support & Safety", items: [
    { to: "/admin/support", label: "Support Inbox", icon: LifeBuoy, area: "support" },
    { to: "/admin/support/sla", label: "Support SLA", icon: Clock, area: "support" },
    { to: "/admin/complaints", label: "Complaints", icon: Flag, area: "complaints" },
    { to: "/admin/safety", label: "Trust & Safety", icon: ShieldAlert, area: "complaints" },
    { to: "/admin/privacy-requests", label: "Privacy Requests", icon: Lock, area: "privacy" },
    { to: "/admin/knowledge-base", label: "Knowledge Base", icon: BookOpen, area: "support" },
  ] },
  { label: "Finance", items: [
    { to: "/admin/finance", label: "Financial Overview", icon: DollarSign, area: "finance" },
    { to: "/admin/payments", label: "Transactions", icon: CreditCard, area: "finance" },
    { to: "/admin/payment-exceptions", label: "Payment Exceptions", icon: AlertTriangle, area: "finance" },
    { to: "/admin/refunds", label: "Refunds", icon: Receipt, area: "refunds" },
    { to: "/admin/disputes", label: "Disputes", icon: Gavel, area: "finance" },
    { to: "/admin/earnings", label: "Therapist Earnings", icon: Wallet, area: "finance" },
    { to: "/admin/payouts", label: "Payouts", icon: BadgeDollarSign, area: "payouts" },
    { to: "/admin/commissions", label: "Commissions", icon: Percent, area: "commissions" },
    { to: "/admin/invoices", label: "Invoices", icon: FileText, area: "finance" },
    { to: "/admin/reconciliation", label: "Reconciliation", icon: Scale, area: "reconciliation" },
    { to: "/admin/financial-reports", label: "Financial Reports", icon: PieChart, area: "finance" },
  ] },
  { label: "Communications", items: [
    { to: "/admin/emails", label: "Email Center", icon: Mail, area: "communications" },
    { to: "/admin/email-templates", label: "Email Templates", icon: FileEdit, area: "communications" },
    { to: "/admin/sms", label: "SMS & WhatsApp", icon: MessageSquare, area: "communications" },
    { to: "/admin/push-notifications", label: "Push & In-App", icon: Smartphone, area: "communications" },
    { to: "/admin/notification-logs", label: "Communication Logs", icon: ScrollText, area: "communications" },
    { to: "/admin/delivery-failures", label: "Delivery Failures", icon: AlertTriangle, area: "communications" },
  ] },
  { label: "Marketplace", items: [
    { to: "/admin/services", label: "Services & Specialties", icon: Tags, area: "marketplace" },
    { to: "/admin/professional-categories", label: "Categories & Languages", icon: Tags, area: "marketplace" },
    { to: "/admin/countries", label: "Countries & Eligibility", icon: Globe, area: "marketplace" },
    { to: "/admin/pricing", label: "Pricing & Packages", icon: BadgeDollarSign, area: "marketplace" },
    { to: "/admin/promotions", label: "Promotions", icon: Percent, area: "marketplace" },
    { to: "/admin/reviews", label: "Reviews & Ratings", icon: Star, area: "reviews" },
  ] },
  { label: "Growth", items: [
    { to: "/admin/acquisition/clients", label: "Client Acquisition", icon: TrendingUp, area: "growth" },
    { to: "/admin/acquisition/therapists", label: "Therapist Acquisition", icon: TrendingUp, area: "growth" },
    { to: "/admin/campaigns", label: "Campaigns & Funnels", icon: Megaphone, area: "growth" },
    { to: "/admin/referrals", label: "Referrals", icon: Share2, area: "growth" },
    { to: "/admin/retention", label: "Retention", icon: Activity, area: "growth" },
  ] },
  { label: "Content", items: [
    { to: "/admin/content", label: "Website & Blogs", icon: FileEdit, area: "content" },
    { to: "/admin/content/faqs", label: "FAQs & Announcements", icon: BookOpen, area: "content" },
    { to: "/admin/content/seo", label: "SEO Configuration", icon: Search, area: "content" },
  ] },
  { label: "Platform Operations", items: [
    { to: "/admin/system-health", label: "System Health", icon: Server, area: "system" },
    { to: "/admin/errors", label: "Error Monitoring", icon: Bug, area: "errors" },
    { to: "/admin/integrations", label: "Integration Status", icon: Plug, area: "system" },
    { to: "/admin/incidents", label: "Incident Management", icon: Siren, area: "incidents" },
    { to: "/admin/automations", label: "Automation Center", icon: Workflow, area: "automations" },
    { to: "/admin/scheduled-jobs", label: "Scheduled Jobs", icon: Clock, area: "system" },
    { to: "/admin/feature-flags", label: "Feature Flags", icon: FlagIcon, area: "system" },
    { to: "/admin/maintenance", label: "Maintenance Mode", icon: Wrench, area: "settings" },
  ] },
  { label: "Administration", items: [
    { to: "/admin/team", label: "Team Members", icon: UsersRound, area: "team" },
    { to: "/admin/roles", label: "Roles & Permissions", icon: KeyRound, area: "roles" },
    { to: "/admin/approvals", label: "Approval Workflows", icon: CheckSquare, area: "approvals" },
    { to: "/admin/audit-logs", label: "Audit Logs", icon: History, area: "audit" },
    { to: "/admin/policies", label: "Policies & Consent", icon: ScrollText, area: "settings" },
    { to: "/admin/data-management", label: "Data Management", icon: Database, area: "settings" },
    { to: "/admin/settings", label: "Platform Settings", icon: Settings, area: "settings" },
  ] },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const role = useAdminStore((s) => s.adminRole);
  const loc = useLocation();
  const activeGroup = useMemo(() => GROUPS.find((g) => g.items.some((i) => loc.pathname.startsWith(i.to)))?.label, [loc.pathname]);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => ({ Overview: true, ...(activeGroup ? { [activeGroup]: true } : {}) }));
  useEffect(() => { if (activeGroup) setOpenGroups((g) => ({ ...g, [activeGroup]: true })); }, [activeGroup]);

  return (
    <nav className="scroll-area flex-1 space-y-1 overflow-y-auto p-3">
      {GROUPS.map((group) => {
        const visible = group.items.filter((i) => !i.area || can(role, i.area, "view"));
        if (visible.length === 0) return null;
        const open = openGroups[group.label] ?? false;
        return (
          <div key={group.label}>
            <button onClick={() => setOpenGroups((g) => ({ ...g, [group.label]: !open }))} className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint hover:text-ink-muted">
              {group.label}
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
            </button>
            {open && (
              <div className="mb-1 space-y-0.5">
                {visible.map((i) => (
                  <NavLink key={i.to} to={i.to} end onClick={onNavigate} className={({ isActive }) => cn("flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors", isActive ? "bg-forest text-white shadow-soft" : "text-ink-soft hover:bg-sage-50 dark:text-sage-100 dark:hover:bg-white/5")}>
                    <i.icon className="h-4 w-4 shrink-0" />{i.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

const BREADCRUMB_LABEL: Record<string, string> = {
  admin: "Admin", dashboard: "Command Center", "live-operations": "Live Operations", "action-center": "Action Center",
  analytics: "Analytics", clients: "Clients", therapists: "Therapists", applications: "Applications",
  verification: "Verification", "credential-renewals": "Credential Renewals", appointments: "Appointments",
  calendar: "Calendar", "live-sessions": "Live Sessions", rescheduling: "Rescheduling", cancellations: "Cancellations",
  "no-shows": "No-Shows", "session-incidents": "Session Incidents", support: "Support", sla: "SLA", complaints: "Complaints",
  safety: "Trust & Safety", "privacy-requests": "Privacy Requests", "knowledge-base": "Knowledge Base", finance: "Finance",
  payments: "Transactions", "payment-exceptions": "Payment Exceptions", refunds: "Refunds", disputes: "Disputes",
  earnings: "Earnings", payouts: "Payouts", commissions: "Commissions", invoices: "Invoices", reconciliation: "Reconciliation",
  "financial-reports": "Financial Reports", emails: "Email Center", "email-templates": "Email Templates", sms: "SMS & WhatsApp",
  "push-notifications": "Push & In-App", "notification-logs": "Communication Logs", "delivery-failures": "Delivery Failures",
  services: "Services", "professional-categories": "Categories", countries: "Countries", pricing: "Pricing", promotions: "Promotions",
  reviews: "Reviews", acquisition: "Acquisition", campaigns: "Campaigns", referrals: "Referrals", retention: "Retention",
  content: "Content", faqs: "FAQs", seo: "SEO", "system-health": "System Health", errors: "Errors", integrations: "Integrations",
  incidents: "Incidents", automations: "Automations", "scheduled-jobs": "Scheduled Jobs", "feature-flags": "Feature Flags",
  maintenance: "Maintenance", team: "Team", roles: "Roles", approvals: "Approvals", "audit-logs": "Audit Logs",
  policies: "Policies", "data-management": "Data Management", settings: "Settings",
};

function Breadcrumbs() {
  const loc = useLocation();
  const parts = loc.pathname.split("/").filter(Boolean);
  return (
    <nav className="flex items-center gap-1 text-xs text-ink-muted">
      {parts.map((p, i) => {
        const to = "/" + parts.slice(0, i + 1).join("/");
        const label = BREADCRUMB_LABEL[p] ?? (p.length > 16 ? p.slice(0, 10) + "…" : p);
        const last = i === parts.length - 1;
        return (
          <span key={to} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 text-ink-faint" />}
            {last ? <span className="font-medium text-ink">{label}</span> : <Link to={to} className="hover:text-forest">{label}</Link>}
          </span>
        );
      })}
    </nav>
  );
}

function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const go = (to: string) => { onClose(); navigate(to); };
  const results = [
    { label: "Clients directory", hint: "client id · name · email", to: "/admin/clients" },
    { label: "Therapists directory", hint: "therapist id · registration", to: "/admin/therapists" },
    { label: "Appointments", hint: "appointment id", to: "/admin/appointments" },
    { label: "Transactions", hint: "payment id · invoice id", to: "/admin/payments" },
    { label: "Support tickets", hint: "ticket id", to: "/admin/support" },
    { label: "Applications", hint: "application id", to: "/admin/applications" },
    { label: "Incidents", hint: "incident id", to: "/admin/incidents" },
  ].filter((r) => !q || r.label.toLowerCase().includes(q.toLowerCase()) || r.hint.includes(q.toLowerCase()));
  return (
    <Modal open={open} onClose={onClose} title="Global search" size="md">
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by client, therapist, appointment, payment or ticket ID…" className="w-full rounded-lg border border-[color:var(--border)] bg-transparent px-3 py-2.5 text-sm" />
      <p className="mt-2 text-xs text-ink-faint">Results respect your admin role. Confidential therapy messages and clinical records are never searchable (spec §9).</p>
      <div className="mt-3 space-y-1">
        {results.map((r) => (
          <button key={r.to} onClick={() => go(r.to)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-sage-50 dark:hover:bg-white/5">
            <span className="font-medium">{r.label}</span><span className="text-xs text-ink-faint">{r.hint}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

export function AdminLayout() {
  const { theme, toggleTheme } = useStore();
  const admin = useAdminStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Keyboard: Cmd/Ctrl-K opens search (spec §9)
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  if (!admin.adminAuthed) return <Navigate to="/admin/login" replace />;

  const openTasks = admin.tasks.filter((t) => t.status !== "resolved").length;
  const role = ADMIN_ROLES.find((r) => r.id === admin.adminRole);

  return (
    <div className="flex min-h-screen bg-[color:var(--page)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[color:var(--border)] bg-[color:var(--surface)] lg:flex">
        <div className="flex h-14 items-center gap-2 border-b border-[color:var(--border)] px-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest font-heading text-sm font-bold text-white">IT</span>
          <div><p className="font-heading text-sm font-bold leading-tight">India Therapist</p><p className="text-[10px] text-ink-faint">Admin Command Center</p></div>
        </div>
        <Sidebar />
        <div className="border-t border-[color:var(--border)] p-3">
          <div className="rounded-lg bg-lavender-50 px-3 py-2 text-[11px] text-ink-muted dark:bg-white/5">Demonstration · simulated data. Frontend roles are not production security.</div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <div className="scroll-area absolute left-0 top-0 flex h-full w-[82%] max-w-xs flex-col overflow-y-auto bg-[color:var(--surface)] shadow-lift">
            <div className="flex h-14 items-center justify-between border-b border-[color:var(--border)] px-4">
              <span className="font-heading font-bold">Admin</span>
              <button onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-[color:var(--border)] bg-[color:var(--surface)]/92 backdrop-blur">
          <div className="flex h-14 items-center gap-2 px-3 lg:px-5">
            <button className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
            <button onClick={() => setSearchOpen(true)} className="hidden h-9 items-center gap-2 rounded-lg border border-[color:var(--border)] px-3 text-sm text-ink-muted hover:border-forest/40 sm:flex">
              <Search className="h-4 w-4" /> Search <kbd className="ml-1 rounded border border-[color:var(--border)] px-1 text-[10px]">⌘K</kbd>
            </button>
            <button onClick={() => setSearchOpen(true)} className="sm:hidden" aria-label="Search"><Search className="h-5 w-5" /></button>

            <div className="ml-auto flex items-center gap-1.5">
              <Select value={admin.dateRange} onChange={(e) => admin.setDateRange(e.target.value)} className="hidden h-9 w-36 text-xs md:block">
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="last_7_days">Last 7 days</option>
                <option value="last_30_days">Last 30 days</option>
                <option value="this_month">This month</option>
                <option value="last_month">Last month</option>
              </Select>
              <Select value={admin.reportingCurrency} onChange={(e) => admin.setReportingCurrency(e.target.value)} className="hidden h-9 w-24 text-xs md:block" aria-label="Reporting currency">
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
              </Select>
              <button onClick={() => navigate("/admin/action-center")} className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[color:var(--border)] text-ink-muted hover:border-forest/40" aria-label="Action center">
                <Bell className="h-4.5 w-4.5" />
                {openTasks > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{openTasks}</span>}
              </button>
              <button onClick={toggleTheme} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[color:var(--border)] text-ink-muted hover:border-forest/40" aria-label="Toggle theme">
                {theme === "light" ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
              </button>
              <div className="relative">
                <button onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2 rounded-lg border border-[color:var(--border)] py-1 pl-1 pr-2 hover:border-forest/40">
                  <Avatar name={admin.adminName} size={28} />
                  <span className="hidden text-left sm:block"><span className="block text-xs font-semibold leading-tight">{admin.adminName}</span><span className="block text-[10px] text-ink-faint">{role?.name}</span></span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-faint" />
                </button>
                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 top-11 z-20 w-64 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3 shadow-lift">
                      <p className="px-1 text-xs font-semibold text-ink-muted">Switch role (dev-only)</p>
                      <Select value={admin.adminRole} onChange={(e) => admin.setAdminRole(e.target.value as any)} className="mt-1.5 text-xs">
                        {ADMIN_ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </Select>
                      <p className="mt-1.5 px-1 text-[10px] text-ink-faint">The role switcher is a demonstration aid, not real access control.</p>
                      <div className="my-2 border-t border-[color:var(--border)]" />
                      <Link to="/admin/team" onClick={() => setProfileOpen(false)} className="block rounded-lg px-2 py-1.5 text-sm hover:bg-sage-50 dark:hover:bg-white/5">Team & profile</Link>
                      <Link to="/" onClick={() => setProfileOpen(false)} className="block rounded-lg px-2 py-1.5 text-sm hover:bg-sage-50 dark:hover:bg-white/5">Back to public site</Link>
                      <button onClick={() => { setProfileOpen(false); admin.logout(); navigate("/admin/login"); }} className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-danger hover:bg-danger/5"><LogOut className="h-4 w-4" /> Sign out</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-[color:var(--border)] px-3 py-1.5 lg:px-5">
            <Breadcrumbs />
            <div className="hidden items-center gap-1.5 lg:flex">
              <span className="text-[11px] text-ink-faint">Display TZ</span>
              <div className="w-48"><TimezoneSelect value={admin.adminTimezone} onChange={admin.setAdminTimezone} compact /></div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6"><Outlet /></main>
      </div>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

export { GROUPS as ADMIN_NAV_GROUPS };
export function AdminRoleSwitcherBadge() {
  const role = useAdminStore((s) => s.adminRole);
  const r = ADMIN_ROLES.find((x) => x.id === role);
  return <Badge tone="lavender">{r?.name}</Badge>;
}
