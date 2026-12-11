import {
  Home, Compass, CalendarDays, MessageSquare, Bookmark, CreditCard, Settings, User,
  LayoutDashboard, Calendar, CalendarClock, Users, UserCircle, Wallet, Star, ShieldCheck,
  LifeBuoy, BriefcaseBusiness, Bell, FileCheck2, Receipt, BadgeDollarSign, Flag, Ticket,
  Tags, Percent, FileText, Megaphone, BarChart3, ScrollText, KeyRound, History, ClipboardList,
} from "lucide-react";
import { DashboardShell, type NavItem } from "./layout";

const CLIENT_NAV: NavItem[] = [
  { to: "/client/home", label: "Home", icon: Home },
  { to: "/client/explore", label: "Explore Therapists", icon: Compass },
  { to: "/client/sessions", label: "My Sessions", icon: CalendarDays },
  { to: "/client/messages", label: "Messages", icon: MessageSquare },
  { to: "/client/saved", label: "Saved", icon: Bookmark },
  { to: "/client/payments", label: "Payments", icon: CreditCard },
  { to: "/client/notifications", label: "Notifications", icon: Bell },
  { to: "/client/support", label: "Support", icon: LifeBuoy },
  { to: "/client/settings", label: "Profile & Settings", icon: Settings },
];
const CLIENT_BOTTOM: NavItem[] = [
  { to: "/client/home", label: "Home", icon: Home },
  { to: "/client/explore", label: "Explore", icon: Compass },
  { to: "/client/sessions", label: "Sessions", icon: CalendarDays },
  { to: "/client/messages", label: "Messages", icon: MessageSquare },
  { to: "/client/settings", label: "Profile", icon: User },
];

const THERAPIST_NAV: NavItem[] = [
  { to: "/professional/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/professional/calendar", label: "Calendar", icon: Calendar },
  { to: "/professional/appointments", label: "Appointments", icon: CalendarClock },
  { to: "/professional/clients", label: "Clients", icon: Users },
  { to: "/professional/messages", label: "Messages", icon: MessageSquare },
  { to: "/professional/profile", label: "Public Profile", icon: UserCircle },
  { to: "/professional/services", label: "Services & Pricing", icon: BadgeDollarSign },
  { to: "/professional/reviews", label: "Reviews", icon: Star },
  { to: "/professional/earnings", label: "Earnings", icon: Wallet },
  { to: "/professional/verification", label: "Verification", icon: ShieldCheck },
  { to: "/professional/settings", label: "Settings", icon: Settings },
  { to: "/professional/support", label: "Support", icon: LifeBuoy },
];
const THERAPIST_BOTTOM: NavItem[] = [
  { to: "/professional/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/professional/calendar", label: "Calendar", icon: Calendar },
  { to: "/professional/appointments", label: "Sessions", icon: CalendarClock },
  { to: "/professional/messages", label: "Messages", icon: MessageSquare },
  { to: "/professional/profile", label: "Profile", icon: UserCircle },
];

const ADMIN_NAV: NavItem[] = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/applications", label: "Applications", icon: ClipboardList },
  { to: "/admin/verification", label: "Verification", icon: FileCheck2 },
  { to: "/admin/therapists", label: "Therapist Directory", icon: Users },
  { to: "/admin/clients", label: "Clients", icon: UserCircle },
  { to: "/admin/appointments", label: "Appointments", icon: CalendarClock },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/refunds", label: "Refunds", icon: Receipt },
  { to: "/admin/payouts", label: "Payouts", icon: BadgeDollarSign },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/complaints", label: "Complaints & Safety", icon: Flag },
  { to: "/admin/support", label: "Support Tickets", icon: Ticket },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/pricing", label: "Pricing", icon: FileText },
  { to: "/admin/commissions", label: "Commission", icon: Percent },
  { to: "/admin/content", label: "Content", icon: ScrollText },
  { to: "/admin/acquisition", label: "Acquisition", icon: Megaphone },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/policies", label: "Policies & Consent", icon: ShieldCheck },
  { to: "/admin/permissions", label: "Roles & Permissions", icon: KeyRound },
  { to: "/admin/audit-logs", label: "Audit Logs", icon: History },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];
const ADMIN_BOTTOM: NavItem[] = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/applications", label: "Apps", icon: ClipboardList },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function ClientShell() {
  return <DashboardShell nav={CLIENT_NAV} bottomNav={CLIENT_BOTTOM} brand="Client" accent="client" />;
}
export function TherapistShell() {
  return <DashboardShell nav={THERAPIST_NAV} bottomNav={THERAPIST_BOTTOM} brand="Therapist" accent="therapist" />;
}
export function AdminShell() {
  return <DashboardShell nav={ADMIN_NAV} bottomNav={ADMIN_BOTTOM} brand="Admin Portal" accent="admin" />;
}

export { BriefcaseBusiness };
