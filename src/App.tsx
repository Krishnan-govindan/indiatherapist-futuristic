import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useStore } from "@/lib/store";
import { Toasts } from "@/components/common";
import { DemoPanel } from "@/components/DemoPanel";
import { CompareBar } from "@/components/therapist";
import { PublicLayout } from "@/components/layout";
import { ClientShell, TherapistShell } from "@/components/shells";
import { AdminLayout } from "@/components/admin/AdminLayout";

import * as Public from "@/pages/public";
import * as Auth from "@/pages/auth";
import * as Client from "@/pages/client";
import * as Pro from "@/pages/professional";
import * as Admin from "@/pages/admin";

// Long-tail module paths that now have a full implementation (so they no longer
// fall through to the self-describing scaffold).
const ADMIN_EXPLICIT_PATHS = new Set<string>([
  "credential-renewals", "calendar", "rescheduling", "cancellations", "no-shows", "session-incidents",
  "support/sla", "safety", "privacy-requests", "knowledge-base",
  "finance", "payment-exceptions", "disputes", "earnings", "invoices", "reconciliation", "financial-reports",
  "emails", "email-templates", "sms", "push-notifications", "notification-logs", "delivery-failures",
  "services", "countries", "promotions", "campaigns", "referrals", "retention",
  "content/faqs", "content/seo",
  "system-health", "errors", "integrations", "incidents", "automations", "scheduled-jobs", "feature-flags", "maintenance",
  "team", "approvals", "data-management",
]);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  const theme = useStore((s) => s.theme);
  const timezoneManual = useStore((s) => s.timezoneManual);
  const setTimezone = useStore((s) => s.setTimezone);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  // Detect the device timezone on first visit; never override a saved manual
  // choice (spec §3.2, §3.4).
  useEffect(() => {
    if (!timezoneManual) {
      try {
        const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (detected) setTimezone(detected, false);
      } catch { /* keep fallback */ }
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Public.Home />} />
          <Route path="/therapists" element={<Public.Marketplace />} />
          <Route path="/therapists/:slug" element={<Public.TherapistProfile />} />
          <Route path="/services" element={<Public.Services />} />
          <Route path="/services/:slug" element={<Public.ServiceDetail />} />
          <Route path="/how-it-works" element={<Public.HowItWorks />} />
          <Route path="/about" element={<Public.About />} />
          <Route path="/join-as-therapist" element={<Public.JoinAsTherapist />} />
          <Route path="/resources" element={<Public.Resources />} />
          <Route path="/blogs/:slug" element={<Public.BlogPost />} />
          <Route path="/privacy" element={<Public.Privacy />} />
          <Route path="/terms" element={<Public.Terms />} />
          <Route path="/cancellation-policy" element={<Public.Cancellation />} />
          <Route path="/urgent-help" element={<Public.UrgentHelp />} />
        </Route>

        {/* Authentication */}
        <Route element={<PublicLayout />}>
          <Route path="/login" element={<Auth.Login />} />
          <Route path="/register" element={<Auth.Register />} />
          <Route path="/verify-email" element={<Auth.VerifyEmail />} />
          <Route path="/verify-phone" element={<Auth.VerifyPhone />} />
          <Route path="/forgot-password" element={<Auth.ForgotPassword />} />
          <Route path="/reset-password" element={<Auth.ResetPassword />} />
          <Route path="/accept-policies" element={<Auth.AcceptPolicies />} />
        </Route>

        {/* Client application */}
        <Route path="/client/onboarding" element={<Client.Onboarding />} />
        <Route path="/client" element={<ClientShell />}>
          <Route index element={<Navigate to="/client/home" replace />} />
          <Route path="home" element={<Client.Home />} />
          <Route path="explore" element={<Client.Explore />} />
          <Route path="matching" element={<Client.Matching />} />
          <Route path="compare" element={<Client.Compare />} />
          <Route path="saved" element={<Client.Saved />} />
          <Route path="booking" element={<Client.Booking />} />
          <Route path="checkout" element={<Client.Checkout />} />
          <Route path="payment-result" element={<Client.PaymentResult />} />
          <Route path="booking-confirmation" element={<Client.BookingConfirmation />} />
          <Route path="sessions" element={<Client.Sessions />} />
          <Route path="sessions/:id" element={<Client.SessionDetail />} />
          <Route path="sessions/:id/reschedule" element={<Client.Reschedule />} />
          <Route path="sessions/:id/cancel" element={<Client.Cancel />} />
          <Route path="sessions/:id/waiting-room" element={<Client.WaitingRoom />} />
          <Route path="sessions/:id/video" element={<Client.Video />} />
          <Route path="sessions/:id/review" element={<Client.ReviewSession />} />
          <Route path="messages" element={<Client.Messages />} />
          <Route path="notifications" element={<Client.Notifications />} />
          <Route path="payments" element={<Client.Payments />} />
          <Route path="support" element={<Client.Support />} />
          <Route path="settings" element={<Client.Settings />} />
        </Route>

        {/* Therapist application */}
        <Route path="/professional/register" element={<Pro.Register />} />
        <Route path="/professional/onboarding" element={<Pro.Onboarding />} />
        <Route path="/professional" element={<TherapistShell />}>
          <Route index element={<Navigate to="/professional/dashboard" replace />} />
          <Route path="application-status" element={<Pro.ApplicationStatus />} />
          <Route path="dashboard" element={<Pro.Dashboard />} />
          <Route path="calendar" element={<Pro.CalendarPage />} />
          <Route path="availability" element={<Pro.Availability />} />
          <Route path="appointments" element={<Pro.Appointments />} />
          <Route path="appointments/:id" element={<Pro.AppointmentDetail />} />
          <Route path="clients" element={<Pro.Clients />} />
          <Route path="messages" element={<Pro.Messages />} />
          <Route path="profile" element={<Pro.Profile />} />
          <Route path="services" element={<Pro.ServicesPricing />} />
          <Route path="reviews" element={<Pro.Reviews />} />
          <Route path="earnings" element={<Pro.Earnings />} />
          <Route path="payouts" element={<Pro.Payouts />} />
          <Route path="verification" element={<Pro.Verification />} />
          <Route path="notifications" element={<Pro.Notifications />} />
          <Route path="settings" element={<Pro.Settings />} />
          <Route path="support" element={<Pro.SupportPage />} />
        </Route>

        {/* Admin authentication (public, un-gated) */}
        <Route path="/admin/login" element={<Admin.AdminLogin />} />
        <Route path="/admin/forgot-password" element={<Admin.AdminForgotPassword />} />
        <Route path="/admin/verify" element={<Admin.AdminVerify />} />

        {/* Admin portal — gated behind the simulated admin auth */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          {/* Overview */}
          <Route path="dashboard" element={<Admin.CommandCenter />} />
          <Route path="live-operations" element={<Admin.LiveOperations />} />
          <Route path="action-center" element={<Admin.ActionCenter />} />
          <Route path="analytics" element={<Admin.Analytics />} />
          {/* People */}
          <Route path="clients" element={<Admin.Clients />} />
          <Route path="clients/:id" element={<Admin.ClientDetail />} />
          <Route path="therapists" element={<Admin.Therapists />} />
          <Route path="therapists/:id" element={<Admin.TherapistDetail />} />
          <Route path="applications" element={<Admin.Applications />} />
          <Route path="applications/:id" element={<Admin.ApplicationDetail />} />
          <Route path="verification" element={<Admin.Verification />} />
          <Route path="credential-renewals" element={<Admin.CredentialRenewals />} />
          {/* Appointments */}
          <Route path="appointments" element={<Admin.Appointments />} />
          <Route path="calendar" element={<Admin.AppointmentCalendar />} />
          <Route path="live-sessions" element={<Admin.LiveSessions />} />
          <Route path="rescheduling" element={<Admin.Rescheduling />} />
          <Route path="cancellations" element={<Admin.Cancellations />} />
          <Route path="no-shows" element={<Admin.NoShows />} />
          <Route path="session-incidents" element={<Admin.SessionIncidents />} />
          {/* Support & Safety */}
          <Route path="support" element={<Admin.Support />} />
          <Route path="support/sla" element={<Admin.SupportSla />} />
          <Route path="complaints" element={<Admin.Complaints />} />
          <Route path="safety" element={<Admin.Safety />} />
          <Route path="privacy-requests" element={<Admin.PrivacyRequests />} />
          <Route path="knowledge-base" element={<Admin.KnowledgeBase />} />
          {/* Marketplace */}
          <Route path="professional-categories" element={<Admin.Categories />} />
          <Route path="services" element={<Admin.Services />} />
          <Route path="countries" element={<Admin.Countries />} />
          <Route path="pricing" element={<Admin.Pricing />} />
          <Route path="promotions" element={<Admin.Promotions />} />
          <Route path="reviews" element={<Admin.Reviews />} />
          {/* Finance */}
          <Route path="finance" element={<Admin.FinancialOverview />} />
          <Route path="payments" element={<Admin.Payments />} />
          <Route path="payment-exceptions" element={<Admin.PaymentExceptions />} />
          <Route path="refunds" element={<Admin.Refunds />} />
          <Route path="disputes" element={<Admin.Disputes />} />
          <Route path="earnings" element={<Admin.Earnings />} />
          <Route path="payouts" element={<Admin.Payouts />} />
          <Route path="commissions" element={<Admin.Commissions />} />
          <Route path="invoices" element={<Admin.Invoices />} />
          <Route path="reconciliation" element={<Admin.Reconciliation />} />
          <Route path="financial-reports" element={<Admin.FinancialReports />} />
          {/* Communications */}
          <Route path="emails" element={<Admin.EmailCenter />} />
          <Route path="email-templates" element={<Admin.EmailTemplates />} />
          <Route path="sms" element={<Admin.SmsWhatsApp />} />
          <Route path="push-notifications" element={<Admin.PushInApp />} />
          <Route path="notification-logs" element={<Admin.CommunicationLogs />} />
          <Route path="delivery-failures" element={<Admin.DeliveryFailures />} />
          {/* Growth */}
          <Route path="acquisition/clients" element={<Admin.Acquisition />} />
          <Route path="acquisition/therapists" element={<Admin.Acquisition />} />
          <Route path="campaigns" element={<Admin.Campaigns />} />
          <Route path="referrals" element={<Admin.Referrals />} />
          <Route path="retention" element={<Admin.Retention />} />
          {/* Content */}
          <Route path="content" element={<Admin.Content />} />
          <Route path="content/faqs" element={<Admin.Faqs />} />
          <Route path="content/seo" element={<Admin.Seo />} />
          {/* Platform operations */}
          <Route path="system-health" element={<Admin.SystemHealth />} />
          <Route path="errors" element={<Admin.ErrorMonitoring />} />
          <Route path="integrations" element={<Admin.Integrations />} />
          <Route path="incidents" element={<Admin.Incidents />} />
          <Route path="automations" element={<Admin.Automations />} />
          <Route path="scheduled-jobs" element={<Admin.ScheduledJobs />} />
          <Route path="feature-flags" element={<Admin.FeatureFlags />} />
          <Route path="maintenance" element={<Admin.Maintenance />} />
          {/* Administration */}
          <Route path="team" element={<Admin.Team />} />
          <Route path="roles" element={<Admin.Roles />} />
          <Route path="approvals" element={<Admin.Approvals />} />
          <Route path="audit-logs" element={<Admin.AuditLogs />} />
          <Route path="privacy-consent" element={<Admin.PrivacyRequests />} />
          <Route path="data-management" element={<Admin.DataManagement />} />
          <Route path="policies" element={<Admin.Policies />} />
          <Route path="settings" element={<Admin.Settings />} />
          {/* Any remaining long-tail module still renders a self-describing scaffold */}
          {Admin.SCAFFOLD_ROUTES.filter((r) => !ADMIN_EXPLICIT_PATHS.has(r.path)).map((r) => (
            <Route key={r.path} path={r.path} element={<Admin.ModuleScaffold title={r.title} purpose={r.purpose} capabilities={r.capabilities} source={r.source} stage={r.stage} />} />
          ))}
        </Route>

        <Route path="*" element={<Public.NotFound />} />
      </Routes>

      <CompareBar />
      <DemoPanel />
      <Toasts />
    </>
  );
}
