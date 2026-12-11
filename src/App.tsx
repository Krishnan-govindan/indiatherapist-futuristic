import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useStore } from "@/lib/store";
import { Toasts } from "@/components/common";
import { DemoPanel } from "@/components/DemoPanel";
import { CompareBar } from "@/components/therapist";
import { PublicLayout } from "@/components/layout";
import { ClientShell, TherapistShell, AdminShell } from "@/components/shells";

import * as Public from "@/pages/public";
import * as Auth from "@/pages/auth";
import * as Client from "@/pages/client";
import * as Pro from "@/pages/professional";
import * as Admin from "@/pages/admin";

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

        {/* Admin portal */}
        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Admin.Dashboard />} />
          <Route path="applications" element={<Admin.Applications />} />
          <Route path="applications/:id" element={<Admin.ApplicationDetail />} />
          <Route path="verification" element={<Admin.Verification />} />
          <Route path="therapists" element={<Admin.Therapists />} />
          <Route path="clients" element={<Admin.Clients />} />
          <Route path="appointments" element={<Admin.Appointments />} />
          <Route path="payments" element={<Admin.Payments />} />
          <Route path="refunds" element={<Admin.Refunds />} />
          <Route path="payouts" element={<Admin.Payouts />} />
          <Route path="reviews" element={<Admin.Reviews />} />
          <Route path="complaints" element={<Admin.Complaints />} />
          <Route path="support" element={<Admin.Support />} />
          <Route path="categories" element={<Admin.Categories />} />
          <Route path="pricing" element={<Admin.Pricing />} />
          <Route path="commissions" element={<Admin.Commissions />} />
          <Route path="content" element={<Admin.Content />} />
          <Route path="acquisition" element={<Admin.Acquisition />} />
          <Route path="analytics" element={<Admin.Analytics />} />
          <Route path="policies" element={<Admin.Policies />} />
          <Route path="permissions" element={<Admin.Permissions />} />
          <Route path="audit-logs" element={<Admin.AuditLogs />} />
          <Route path="settings" element={<Admin.Settings />} />
        </Route>

        <Route path="*" element={<Public.NotFound />} />
      </Routes>

      <CompareBar />
      <DemoPanel />
      <Toasts />
    </>
  );
}
