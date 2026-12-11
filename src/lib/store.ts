import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  UserRole,
  ThemeMode,
  ClientProfile,
  Appointment,
  Review,
  ReviewState,
  Payment,
  Refund,
  AppNotification,
  Conversation,
  BookingDraft,
  PaymentScenario,
  ClientPreferences,
  TherapistAvailabilityConfig,
} from "./types";
import {
  DEMO_CLIENT,
  DEMO_THERAPIST,
  SEED_APPOINTMENTS,
  THERAPIST_SEED_APPOINTMENTS,
  THERAPIST_SCHEDULES,
  REVIEWS,
  PAYMENTS,
  REFUNDS,
  SEED_NOTIFICATIONS,
  SEED_CONVERSATIONS,
  getTherapist,
} from "./mockData";
import { guessTimezone } from "./utils";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "warning";
}

// The therapist whose workspace the demo represents ("you, the therapist").
export const ACTIVE_THERAPIST_ID = DEMO_THERAPIST.id;

// One canonical appointment list (spec §19 — a shared source of truth). The
// client, therapist and admin screens are all filtered views of this array.
function unifiedAppointments(): Appointment[] {
  const byId = new Map<string, Appointment>();
  for (const a of [...SEED_APPOINTMENTS, ...THERAPIST_SEED_APPOINTMENTS]) {
    if (!byId.has(a.id)) byId.set(a.id, a);
  }
  return [...byId.values()];
}

function seedTherapistAvailability(): TherapistAvailabilityConfig {
  const s = THERAPIST_SCHEDULES[ACTIVE_THERAPIST_ID];
  return {
    workdays: s?.workdays ?? [1, 2, 3, 4, 5],
    workStart: s?.workStart ?? 10,
    workEnd: s?.workEnd ?? 18,
    buffer: s?.buffer ?? 15,
    minNoticeHours: 2,
    horizonDays: 60,
    blocked: [],
    acceptingNewClients: true,
  };
}

interface AppState {
  // Demo identity & chrome
  role: UserRole;
  theme: ThemeMode;
  country: string;
  currency: string;
  timezone: string; // single source of truth for display timezone (spec §3.4)
  timezoneManual: boolean; // true once the user has chosen explicitly
  demoPanelOpen: boolean;
  authed: boolean;

  // Data (mutable demo records)
  client: ClientProfile;
  appointments: Appointment[]; // canonical, all roles (spec §19)
  reviews: Review[];
  payments: Payment[];
  refunds: Refund[];
  notifications: AppNotification[];
  conversations: Conversation[];
  therapistAvailability: TherapistAvailabilityConfig; // for ACTIVE_THERAPIST_ID

  // Flows
  bookingDraft: BookingDraft | null;
  comparison: string[]; // therapist ids (max 3)
  paymentScenario: PaymentScenario;
  loginIntent: string | null; // route to return to after auth (spec §12)
  toasts: Toast[];

  // Actions — chrome
  setRole: (r: UserRole) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setCountry: (c: string) => void;
  setCurrency: (c: string) => void;
  setTimezone: (tz: string, manual?: boolean) => void;
  setDemoPanel: (open: boolean) => void;
  setAuthed: (v: boolean) => void;
  setPaymentScenario: (s: PaymentScenario) => void;
  setLoginIntent: (path: string | null) => void;

  // Actions — client data
  toggleSaved: (id: string) => void;
  addRecentlyViewed: (id: string) => void;
  savePreferences: (p: ClientPreferences) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;

  // Therapist availability (spec §8)
  setTherapistAvailability: (patch: Partial<TherapistAvailabilityConfig>) => void;
  toggleBlockedDate: (dateISO: string) => void;

  // Booking lifecycle
  startBooking: (d: BookingDraft) => void;
  updateBooking: (patch: Partial<BookingDraft>) => void;
  clearBooking: () => void;
  confirmBooking: () => Appointment | null;
  rescheduleAppointment: (id: string, startISO: string) => void;
  cancelAppointment: (id: string, reason?: string) => void;
  completeAppointment: (id: string) => void;
  submitReview: (r: Review) => void;
  moderateReview: (id: string, action: "publish" | "remove" | "reject") => void;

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
  appointments: unifiedAppointments(),
  reviews: structuredClone(REVIEWS),
  payments: structuredClone(PAYMENTS),
  refunds: structuredClone(REFUNDS),
  notifications: structuredClone(SEED_NOTIFICATIONS),
  conversations: structuredClone(SEED_CONVERSATIONS),
  therapistAvailability: seedTherapistAvailability(),
});

let toastSeq = 0;
let recordSeq = 0;
const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(++recordSeq).toString(36)}`;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      role: "guest",
      theme: "light",
      country: "US",
      currency: "USD",
      timezone: guessTimezone(), // detected on first visit (spec §3.2)
      timezoneManual: false,
      demoPanelOpen: false,
      authed: false,
      ...freshData(),

      bookingDraft: null,
      comparison: [],
      paymentScenario: "success",
      loginIntent: null,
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
      setTimezone: (timezone, manual = true) => {
        set({ timezone, timezoneManual: manual || get().timezoneManual });
        // keep the client record's timezone in step for booking records
        set({ client: { ...get().client, timezone } });
      },
      setDemoPanel: (demoPanelOpen) => set({ demoPanelOpen }),
      setAuthed: (authed) => set({ authed }),
      setPaymentScenario: (paymentScenario) => set({ paymentScenario }),
      setLoginIntent: (loginIntent) => set({ loginIntent }),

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

      setTherapistAvailability: (patch) =>
        set({ therapistAvailability: { ...get().therapistAvailability, ...patch } }),
      toggleBlockedDate: (dateISO) => {
        const cur = get().therapistAvailability.blocked;
        const next = cur.includes(dateISO) ? cur.filter((d) => d !== dateISO) : [...cur, dateISO];
        set({ therapistAvailability: { ...get().therapistAvailability, blocked: next } });
      },

      startBooking: (bookingDraft) => set({ bookingDraft }),
      updateBooking: (patch) =>
        set({ bookingDraft: { ...(get().bookingDraft as BookingDraft), ...patch } }),
      clearBooking: () => set({ bookingDraft: null }),
      confirmBooking: () => {
        const d = get().bookingDraft;
        if (!d || !d.startISO) return null;
        const therapist = getTherapist(d.therapistId);
        if (!therapist) return null;

        const pricing = therapist.pricing.find((p) => p.duration === d.durationMinutes);
        const baseFee =
          d.feeUSD ??
          (d.sessionType === "couples" ? pricing?.couplesFeeUSD ?? pricing?.individualFeeUSD : pricing?.individualFeeUSD) ??
          60;
        const discount = d.discountUSD ?? 0;
        const tax = d.taxUSD ?? Math.round((baseFee - discount) * 0.05 * 100) / 100;
        const total = d.totalUSD ?? Math.round((baseFee - discount + tax) * 100) / 100;
        const now = new Date().toISOString();
        const currency = get().currency;

        const appt: Appointment = {
          id: uid("ap"),
          therapistId: d.therapistId,
          clientId: get().client.id,
          startISO: d.startISO,
          durationMinutes: d.durationMinutes,
          sessionType: d.sessionType,
          format: "video",
          status: "upcoming",
          paymentStatus: "paid",
          priceUSD: baseFee,
          currency, // locked at purchase — historical receipts keep this (spec §15)
          createdAt: now,
          clientTimezone: get().timezone,
          intakeSummary: d.intake?.focus || undefined,
        };
        const payment: Payment = {
          id: uid("pay"),
          appointmentId: appt.id,
          clientId: appt.clientId,
          therapistId: appt.therapistId,
          grossUSD: baseFee,
          taxUSD: tax,
          totalUSD: total,
          currency,
          method: d.method ?? "card",
          status: "paid",
          createdAt: now,
        };
        const clientNotif: AppNotification = {
          id: uid("n"),
          category: "appointment_confirmation",
          title: "Booking confirmed",
          body: `Your session with ${therapist.displayName} is confirmed.`,
          createdAt: now,
          read: false,
          audience: "client",
        };
        // Therapist-visible notification so the booking surfaces across roles (spec §10, §19)
        const therapistNotif: AppNotification = {
          id: uid("n"),
          category: "appointment_confirmation",
          title: "New booking",
          body: `A client booked a ${d.durationMinutes}-minute ${d.sessionType} session.`,
          createdAt: now,
          read: false,
          audience: "therapist",
        };
        set({
          appointments: [appt, ...get().appointments],
          payments: [payment, ...get().payments],
          notifications: [clientNotif, therapistNotif, ...get().notifications],
          bookingDraft: null,
        });
        return appt;
      },
      rescheduleAppointment: (id, startISO) => {
        const prev = get().appointments.find((a) => a.id === id);
        set({
          appointments: get().appointments.map((a) =>
            a.id === id ? { ...a, startISO, status: "upcoming" } : a
          ),
          notifications: [
            {
              id: uid("n"),
              category: "reschedule",
              title: "Appointment rescheduled",
              body: prev ? `Your session was moved to a new time.` : "Appointment updated.",
              createdAt: new Date().toISOString(),
              read: false,
              audience: "client",
            },
            ...get().notifications,
          ],
        });
        get().pushToast({ title: "Appointment rescheduled", description: "The previous slot was released.", variant: "success" });
      },
      cancelAppointment: (id, reason) => {
        const appt = get().appointments.find((a) => a.id === id);
        const hoursUntil = appt ? (new Date(appt.startISO).getTime() - Date.now()) / 3600000 : 0;
        const fullRefund = hoursUntil >= 24;
        const refunds = [...get().refunds];
        if (appt) {
          const pay = get().payments.find((p) => p.appointmentId === appt.id);
          if (pay && pay.status === "paid") {
            refunds.unshift({
              id: uid("rf"),
              paymentId: pay.id,
              amountUSD: fullRefund ? pay.grossUSD : Math.round(pay.grossUSD * 0.5 * 100) / 100,
              type: fullRefund ? "full" : "partial",
              status: fullRefund ? "completed" : "processing",
              reason: reason || (fullRefund ? "Cancelled more than 24h before session" : "Late cancellation — partial refund / credit"),
              createdAt: new Date().toISOString(),
            });
          }
        }
        set({
          refunds,
          appointments: get().appointments.map((a) =>
            a.id === id
              ? { ...a, status: "cancelled", paymentStatus: fullRefund ? "refunded" : "partially_refunded" }
              : a
          ),
          payments: get().payments.map((p) =>
            p.appointmentId === id ? { ...p, status: fullRefund ? "refunded" : "partially_refunded" } : p
          ),
          notifications: [
            {
              id: uid("n"),
              category: "cancellation",
              title: "Appointment cancelled",
              body: fullRefund ? "Your session was cancelled. A full refund is being processed." : "Your session was cancelled. A partial refund or session credit applies.",
              createdAt: new Date().toISOString(),
              read: false,
              audience: "client",
            },
            ...get().notifications,
          ],
        });
        get().pushToast({
          title: "Appointment cancelled",
          description: fullRefund ? "Full refund requested per policy." : "Partial refund / credit per policy.",
          variant: "info",
        });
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
      moderateReview: (id, action) => {
        const state: ReviewState = action === "publish" ? "published" : action === "reject" ? "rejected" : "removed";
        set({
          reviews: get().reviews.map((r) => (r.id === id ? { ...r, state, flagged: false } : r)),
        });
        get().pushToast({
          title: action === "publish" ? "Review approved & published" : action === "reject" ? "Review rejected" : "Review removed",
          variant: action === "publish" ? "success" : "warning",
        });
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
                      id: uid("m"),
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
        set({ ...freshData(), bookingDraft: null, comparison: [], paymentScenario: "success", loginIntent: null });
        get().pushToast({ title: "Demo environment reset", variant: "success" });
      },
    }),
    {
      name: "it2-demo",
      // Persist only safe demonstration preferences (spec §3.4, §35) — never health
      // info, passwords, certificates, payment data or private messages.
      partialize: (s) => ({
        theme: s.theme,
        role: s.role,
        country: s.country,
        currency: s.currency,
        timezone: s.timezone,
        timezoneManual: s.timezoneManual,
        authed: s.authed,
      }),
    }
  )
);

// ---- Derived selectors (shared source of truth, spec §19) ------------------
export const selectClientAppointments = (s: AppState) =>
  s.appointments.filter((a) => a.clientId === s.client.id);
export const selectTherapistAppointments = (s: AppState) =>
  s.appointments.filter((a) => a.therapistId === ACTIVE_THERAPIST_ID);
