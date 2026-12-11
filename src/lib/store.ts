import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  UserRole,
  ThemeMode,
  ClientProfile,
  Appointment,
  Review,
  Payment,
  Refund,
  AppNotification,
  Conversation,
  BookingDraft,
  PaymentScenario,
  ClientPreferences,
} from "./types";
import {
  DEMO_CLIENT,
  SEED_APPOINTMENTS,
  THERAPIST_SEED_APPOINTMENTS,
  REVIEWS,
  PAYMENTS,
  REFUNDS,
  SEED_NOTIFICATIONS,
  SEED_CONVERSATIONS,
  getTherapist,
} from "./mockData";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "warning";
}

interface AppState {
  // Demo identity & chrome
  role: UserRole;
  theme: ThemeMode;
  country: string;
  currency: string;
  demoPanelOpen: boolean;
  authed: boolean;

  // Data (mutable demo records)
  client: ClientProfile;
  appointments: Appointment[];
  therapistAppointments: Appointment[];
  reviews: Review[];
  payments: Payment[];
  refunds: Refund[];
  notifications: AppNotification[];
  conversations: Conversation[];

  // Flows
  bookingDraft: BookingDraft | null;
  comparison: string[]; // therapist ids (max 3)
  paymentScenario: PaymentScenario;
  toasts: Toast[];

  // Actions — chrome
  setRole: (r: UserRole) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setCountry: (c: string) => void;
  setCurrency: (c: string) => void;
  setDemoPanel: (open: boolean) => void;
  setAuthed: (v: boolean) => void;
  setPaymentScenario: (s: PaymentScenario) => void;

  // Actions — client data
  toggleSaved: (id: string) => void;
  addRecentlyViewed: (id: string) => void;
  savePreferences: (p: ClientPreferences) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;

  // Booking lifecycle
  startBooking: (d: BookingDraft) => void;
  updateBooking: (patch: Partial<BookingDraft>) => void;
  clearBooking: () => void;
  confirmBooking: () => Appointment | null;
  rescheduleAppointment: (id: string, startISO: string) => void;
  cancelAppointment: (id: string, reason?: string) => void;
  completeAppointment: (id: string) => void;
  submitReview: (r: Review) => void;

  // Messaging / notifications
  sendMessage: (conversationId: string, text: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  // Toasts
  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;

  // Reset
  resetDemo: () => void;
}

const freshData = () => ({
  client: structuredClone(DEMO_CLIENT),
  appointments: structuredClone(SEED_APPOINTMENTS),
  therapistAppointments: structuredClone(THERAPIST_SEED_APPOINTMENTS),
  reviews: structuredClone(REVIEWS),
  payments: structuredClone(PAYMENTS),
  refunds: structuredClone(REFUNDS),
  notifications: structuredClone(SEED_NOTIFICATIONS),
  conversations: structuredClone(SEED_CONVERSATIONS),
});

let toastSeq = 0;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      role: "guest",
      theme: "light",
      country: "US",
      currency: "USD",
      demoPanelOpen: false,
      authed: false,
      ...freshData(),

      bookingDraft: null,
      comparison: [],
      paymentScenario: "success",
      toasts: [],

      setRole: (role) => {
        set({ role, authed: role !== "guest" });
      },
      setTheme: (theme) => {
        set({ theme });
        document.documentElement.classList.toggle("dark", theme === "dark");
      },
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        get().setTheme(next);
      },
      setCountry: (country) => set({ country }),
      setCurrency: (currency) => set({ currency }),
      setDemoPanel: (demoPanelOpen) => set({ demoPanelOpen }),
      setAuthed: (authed) => set({ authed }),
      setPaymentScenario: (paymentScenario) => set({ paymentScenario }),

      toggleSaved: (id) => {
        const saved = get().client.savedTherapistIds;
        const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
        set({ client: { ...get().client, savedTherapistIds: next } });
        get().pushToast({
          title: saved.includes(id) ? "Removed from saved" : "Saved therapist",
          variant: "success",
        });
      },
      addRecentlyViewed: (id) => {
        const rv = get().client.recentlyViewedIds.filter((x) => x !== id);
        set({ client: { ...get().client, recentlyViewedIds: [id, ...rv].slice(0, 8) } });
      },
      savePreferences: (preferences) => set({ client: { ...get().client, preferences } }),
      toggleCompare: (id) => {
        const list = get().comparison;
        if (list.includes(id)) {
          set({ comparison: list.filter((x) => x !== id) });
        } else if (list.length < 3) {
          set({ comparison: [...list, id] });
        } else {
          get().pushToast({ title: "Compare up to 3 therapists", variant: "warning" });
        }
      },
      clearCompare: () => set({ comparison: [] }),

      startBooking: (bookingDraft) => set({ bookingDraft }),
      updateBooking: (patch) =>
        set({ bookingDraft: { ...(get().bookingDraft as BookingDraft), ...patch } }),
      clearBooking: () => set({ bookingDraft: null }),
      confirmBooking: () => {
        const d = get().bookingDraft;
        if (!d || !d.startISO) return null;
        const therapist = getTherapist(d.therapistId);
        if (!therapist) return null;
        const price =
          therapist.pricing.find((p) => p.duration === d.durationMinutes)?.[
            d.sessionType === "couples" ? "couplesFeeUSD" : "individualFeeUSD"
          ] ??
          therapist.pricing.find((p) => p.duration === d.durationMinutes)?.individualFeeUSD ??
          60;
        const appt: Appointment = {
          id: `ap_${Date.now()}`,
          therapistId: d.therapistId,
          clientId: get().client.id,
          startISO: d.startISO,
          durationMinutes: d.durationMinutes,
          sessionType: d.sessionType,
          format: "video",
          status: "upcoming",
          paymentStatus: "paid",
          priceUSD: price,
          currency: get().currency,
          createdAt: new Date().toISOString(),
          clientTimezone: get().client.timezone,
        };
        const payment: Payment = {
          id: `pay_${Date.now()}`,
          appointmentId: appt.id,
          clientId: appt.clientId,
          therapistId: appt.therapistId,
          grossUSD: price,
          taxUSD: Math.round(price * 0.05 * 100) / 100,
          totalUSD: Math.round(price * 1.05 * 100) / 100,
          currency: appt.currency,
          method: "card",
          status: "paid",
          createdAt: new Date().toISOString(),
        };
        const notif: AppNotification = {
          id: `n_${Date.now()}`,
          category: "appointment_confirmation",
          title: "Booking confirmed",
          body: `Your session with ${therapist.displayName} is confirmed.`,
          createdAt: new Date().toISOString(),
          read: false,
          audience: "client",
        };
        set({
          appointments: [appt, ...get().appointments],
          payments: [payment, ...get().payments],
          notifications: [notif, ...get().notifications],
          bookingDraft: null,
        });
        return appt;
      },
      rescheduleAppointment: (id, startISO) => {
        set({
          appointments: get().appointments.map((a) =>
            a.id === id ? { ...a, startISO, status: "upcoming" } : a
          ),
        });
        get().pushToast({ title: "Appointment rescheduled", variant: "success" });
      },
      cancelAppointment: (id) => {
        set({
          appointments: get().appointments.map((a) =>
            a.id === id ? { ...a, status: "cancelled", paymentStatus: "refunded" } : a
          ),
        });
        get().pushToast({ title: "Appointment cancelled", description: "Refund requested per policy.", variant: "info" });
      },
      completeAppointment: (id) => {
        set({
          appointments: get().appointments.map((a) =>
            a.id === id ? { ...a, status: "completed" } : a
          ),
        });
      },
      submitReview: (r) => {
        set({
          reviews: [r, ...get().reviews],
          appointments: get().appointments.map((a) =>
            a.id === r.appointmentId ? { ...a, reviewId: r.id } : a
          ),
        });
        get().pushToast({ title: "Review submitted", description: "It will appear after moderation.", variant: "success" });
      },

      sendMessage: (conversationId, text) => {
        set({
          conversations: get().conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessageAt: new Date().toISOString(),
                  messages: [
                    ...c.messages,
                    {
                      id: `m_${Date.now()}`,
                      conversationId,
                      senderRole: "client",
                      text,
                      sentAt: new Date().toISOString(),
                      read: true,
                    },
                  ],
                }
              : c
          ),
        });
      },
      markAllNotificationsRead: () =>
        set({ notifications: get().notifications.map((n) => ({ ...n, read: true })) }),
      markNotificationRead: (id) =>
        set({ notifications: get().notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }),

      pushToast: (t) => {
        const id = `t_${++toastSeq}_${Date.now()}`;
        set({ toasts: [...get().toasts, { ...t, id }] });
        setTimeout(() => get().dismissToast(id), 4200);
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

      resetDemo: () => {
        set({ ...freshData(), bookingDraft: null, comparison: [], paymentScenario: "success" });
        get().pushToast({ title: "Demo environment reset", variant: "success" });
      },
    }),
    {
      name: "it2-demo",
      // Persist only safe demonstration preferences (spec §35) — never health
      // info, passwords, certificates, payment data or private messages.
      partialize: (s) => ({
        theme: s.theme,
        role: s.role,
        country: s.country,
        currency: s.currency,
        authed: s.authed,
      }),
    }
  )
);
