// ============================================================================
// India Therapist 2.0 — Seeded mock data (spec §35)
// Deterministic, synthetic, and clearly fictional. No real people, no real
// health information, no persistence of sensitive data. All therapist profiles
// are demonstration content.
// ============================================================================
import type {
  TherapistPublicProfile,
  ClientProfile,
  Appointment,
  Review,
  Payment,
  Refund,
  Payout,
  TherapistApplication,
  AppNotification,
  Conversation,
  SupportTicket,
  SafetyReport,
  AcquisitionEvent,
  AuditEvent,
  SessionPackage,
  PolicyVersion,
  ProfessionalCategory,
  VerificationState,
  ServicePricing,
} from "./types";
import { CONCERNS, APPROACHES, CLIENT_POPULATIONS, LANGUAGES, COUNTRIES, REGISTRATION_AUTHORITIES } from "./taxonomy";
import { slugify, addMinutesISO } from "./utils";

// ---- Seeded PRNG (mulberry32) ----------------------------------------------
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260211);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const pickN = <T,>(arr: T[], n: number): T[] => {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
};
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const chance = (p: number) => rand() < p;

// ---- Name pools (fictional) ------------------------------------------------
const FEMALE = ["Ananya","Priya","Divya","Kavya","Meera","Sneha","Radha","Lakshmi","Deepa","Nisha","Anjali","Pooja","Shruti","Revathi","Aishwarya","Gayatri","Ishita","Trisha","Vaishnavi","Sunita","Ritu","Neha","Manasa","Sowmya","Fatima","Zoya","Aditi","Charanya","Keerthana","Padma"];
const MALE = ["Arjun","Rahul","Vikram","Karthik","Rohan","Aditya","Sanjay","Anil","Vivek","Nikhil","Suresh","Prakash","Ramesh","Harish","Deepak","Varun","Tarun","Gaurav","Imran","Aakash","Siddharth","Pranav","Rajesh","Naveen","Abhishek","Krishna","Manoj","Yusuf","Farhan","Devendra"];
const LAST = ["Iyer","Nair","Menon","Sharma","Verma","Reddy","Rao","Gupta","Patel","Shah","Desai","Kulkarni","Joshi","Bhatt","Pillai","Krishnan","Subramanian","Chatterjee","Banerjee","Mukherjee","Das","Ghosh","Khan","Sheikh","Kapoor","Malhotra","Chopra","Nambiar","Varghese","Thomas","Fernandes","Naidu","Agarwal","Mehta","Singh"];

const CATEGORIES: ProfessionalCategory[] = [
  "clinical_psychologist",
  "counseling_psychologist",
  "psychotherapist",
  "counselor",
  "marriage_family_counselor",
];

const TITLES: Record<ProfessionalCategory, string> = {
  clinical_psychologist: "Clinical Psychologist",
  counseling_psychologist: "Counseling Psychologist",
  psychotherapist: "Psychotherapist",
  counselor: "Counselor",
  marriage_family_counselor: "Marriage & Family Counselor",
  psychiatrist: "Psychiatrist",
};

const DEGREES = ["M.Phil Clinical Psychology","M.A. Applied Psychology","M.Sc Counseling Psychology","M.A. Psychology","PsyD","Ph.D Psychology","PG Diploma in Counseling","M.A. Clinical Psychology"];
const INSTITUTIONS = ["NIMHANS, Bengaluru","TISS, Mumbai","Christ University, Bengaluru","Delhi University","University of Madras","Jamia Millia Islamia","Amity University","Symbiosis, Pune","Ambedkar University","Fergusson College"];

const BIO_OPENERS = [
  "I believe therapy should feel like a conversation with someone who truly understands where you come from.",
  "My work is grounded in warmth, cultural context and practical tools you can use between sessions.",
  "I support people navigating the space between tradition, family expectations and their own path.",
  "Together we'll make sense of what you're carrying, at a pace that feels safe for you.",
  "I offer a calm, non-judgmental space to think things through and feel a little lighter.",
];
const PHILOSOPHIES = [
  "Change happens in a relationship built on trust, honesty and respect.",
  "You are the expert on your own life; my role is to help you hear yourself more clearly.",
  "Small, consistent steps create lasting change.",
  "Healing is not linear, and that's completely okay.",
];
const EXPECT = [
  "The first session is a relaxed conversation. There's no pressure to share more than you're comfortable with.",
  "We'll talk about what brought you here and what you'd like to be different, then agree on a way forward.",
  "Expect to be listened to carefully. We'll go at your pace and revisit goals together.",
];
const REVIEW_LINES = [
  "Felt genuinely heard from the very first session.",
  "Explained things clearly and never rushed me.",
  "So good to speak with someone who understands the cultural side of things.",
  "Practical, warm and easy to talk to.",
  "Helped me feel less alone being so far from home.",
  "Patient, kind and very professional.",
  "The scheduling across timezones was effortless.",
  "I always leave our sessions feeling a bit lighter.",
  "Respectful and never judgmental.",
  "Gave me tools I actually use day to day.",
];

export function avatarUrl(seed: string, gender: string): string {
  const style = "lorelei";
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=c9e3d8,d9cbe7,f3f9f6`;
}

// ---- Therapist generation --------------------------------------------------
function makePricing(base: number): ServicePricing[] {
  const durations: (30 | 45 | 60 | 90)[] = [30, 45, 60, 90];
  const chosen = chance(0.75) ? [45, 60] : pickN(durations, int(2, 4)).sort((a, b) => a - b);
  const set = Array.from(new Set([...chosen, 60])) as (30 | 45 | 60 | 90)[];
  return set.sort((a, b) => a - b).map((d) => {
    const factor = d === 30 ? 0.6 : d === 45 ? 0.8 : d === 60 ? 1 : 1.4;
    const ind = Math.round((base * factor) / 5) * 5;
    return {
      duration: d,
      individualFeeUSD: ind,
      couplesFeeUSD: chance(0.6) ? Math.round((ind * 1.3) / 5) * 5 : undefined,
    };
  });
}

const VERIF_SPREAD: VerificationState[] = [
  "approved","approved","approved","approved","approved","approved","approved","approved",
  "approved","approved","approved","approved","human_review_required","registration_expired",
  "temporarily_suspended","additional_documents_required",
];

export interface TherapistSchedule {
  workdays: number[];
  workStart: number; // local hour
  workEnd: number;
  buffer: number; // minutes
  maxPerDay: number;
  blocked: string[]; // yyyy-mm-dd
}
export const THERAPIST_SCHEDULES: Record<string, TherapistSchedule> = {};

function generateTherapists(count: number): TherapistPublicProfile[] {
  const list: TherapistPublicProfile[] = [];
  const usedSlugs = new Set<string>();
  for (let i = 0; i < count; i++) {
    const gender: "female" | "male" | "nonbinary" = chance(0.56) ? "female" : chance(0.95) ? "male" : "nonbinary";
    const first = gender === "male" ? pick(MALE) : pick(FEMALE);
    const last = pick(LAST);
    const name = `${first} ${last}`;
    const prefix = chance(0.55) ? "Dr. " : "";
    const displayName = `${prefix}${name}`;
    let slug = slugify(`${first}-${last}`);
    while (usedSlugs.has(slug)) slug = slugify(`${first}-${last}-${int(2, 99)}`);
    usedSlugs.add(slug);

    const category = pick(CATEGORIES);
    const years = int(1, 28);
    const isNew = years <= 2 && chance(0.5);
    const verificationState = pick(VERIF_SPREAD);
    const verified = verificationState === "approved";
    const published = verified;

    const langPool = ["en", ...pickN(LANGUAGES.filter((l) => l.code !== "en").map((l) => l.code), int(1, 3))];
    const concerns = pickN(CONCERNS.map((c) => c.id), int(3, 7));
    const approaches = pickN(APPROACHES, int(2, 5));
    const base = int(18, 120);
    const pricing = makePricing(base);
    const reviewCount = isNew ? 0 : int(3, 240);
    const rating = isNew ? 0 : Math.round((3.8 + rand() * 1.2) * 10) / 10;
    const completed = isNew ? int(0, 4) : int(reviewCount, reviewCount * 4 + 20);

    // next available: weighted toward soon
    const r = rand();
    const hoursOut = r < 0.18 ? int(2, 10) : r < 0.42 ? int(20, 34) : r < 0.72 ? int(48, 150) : int(160, 480);
    const nextAvailableISO = addMinutesISO(new Date().toISOString(), hoursOut * 60);

    const tz = chance(0.78) ? "Asia/Kolkata" : pick(["America/New_York", "Europe/London", "Asia/Dubai", "Australia/Sydney", "America/Toronto"]);
    const nriExperience = chance(0.62);
    const couplesExperience = concerns.some((c) => ["marriage", "premarital", "divorce", "family"].includes(c)) || chance(0.3);

    // Eligibility: all can serve India; subset serve other countries
    const eligibility = COUNTRIES.map((c) => ({
      countryCode: c.code,
      eligible: c.code === "IN" ? true : chance(nriExperience ? 0.8 : 0.45),
      note: c.code === "IN" ? undefined : "Service eligibility varies by professional scope and jurisdiction.",
    }));

    const id = `th_${(i + 1).toString().padStart(4, "0")}`;
    THERAPIST_SCHEDULES[id] = {
      workdays: chance(0.5) ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6],
      workStart: int(8, 11),
      workEnd: int(17, 21),
      buffer: pick([10, 15, 15, 30]),
      maxPerDay: int(4, 9),
      blocked: [],
    };

    list.push({
      id,
      slug,
      displayName,
      title: TITLES[category],
      category,
      photoUrl: avatarUrl(slug, gender),
      gender,
      verified,
      verificationState,
      yearsExperience: years,
      languages: langPool,
      concerns,
      approaches,
      shortBio: pick(BIO_OPENERS),
      bio:
        pick(BIO_OPENERS) +
        " " +
        `Over ${years} years I have supported ${pick(["students", "working professionals", "couples", "young adults", "families"])} through ${pick(concerns.map((c) => CONCERNS.find((x) => x.id === c)?.label.toLowerCase() ?? c))} and related concerns. ` +
        pick(PHILOSOPHIES),
      philosophy: pick(PHILOSOPHIES),
      whatToExpect: pick(EXPECT),
      clientPopulations: pickN(CLIENT_POPULATIONS, int(2, 4)),
      nriExperience,
      couplesExperience,
      pricing,
      currency: "USD",
      rating,
      reviewCount,
      completedSessions: completed,
      isNew,
      acceptingNewClients: verificationState === "temporarily_suspended" ? false : chance(0.85),
      nextAvailableISO,
      timezone: tz,
      eligibility,
      introVideo: chance(0.4),
      registrations: [
        { authority: pick(REGISTRATION_AUTHORITIES), verified: verified },
      ],
      qualifications: pickN(DEGREES, int(1, 2)).map((d) => ({
        degree: d,
        institution: pick(INSTITUTIONS),
        year: 2026 - years - int(0, 3),
      })),
      published,
    });
  }
  return list;
}

export const THERAPISTS: TherapistPublicProfile[] = generateTherapists(500);
export const PUBLISHED_THERAPISTS = THERAPISTS.filter((t) => t.published);

export function getTherapist(idOrSlug: string): TherapistPublicProfile | undefined {
  return THERAPISTS.find((t) => t.id === idOrSlug || t.slug === idOrSlug);
}

// ---- Clients ---------------------------------------------------------------
export const DEMO_CLIENT: ClientProfile = {
  id: "cl_demo",
  displayName: "Ananya",
  fullName: "Ananya Krishnan",
  email: "ananya@demo.indiatherapist.com",
  phone: "+1 (415) 555-0132",
  country: "US",
  timezone: "America/New_York",
  currency: "USD",
  avatarUrl: avatarUrl("ananya-demo", "female"),
  joinedAt: "2026-09-02T10:00:00Z",
  preferences: {
    supportType: ["I've been to therapy before"],
    concerns: ["anxiety", "nri", "workplace"],
    preferredLanguages: ["en", "ta"],
    preferredGender: "any",
    sessionFormat: "individual",
    preferredTimes: ["evening"],
    country: "US",
    timezone: "America/New_York",
    priceRange: [20, 90],
    priorExperience: "some",
    wantsNriExperience: true,
    completed: true,
  },
  savedTherapistIds: [THERAPISTS[4].id, THERAPISTS[11].id, THERAPISTS[23].id],
  recentlyViewedIds: [THERAPISTS[2].id, THERAPISTS[7].id],
};

export const CLIENTS: ClientProfile[] = [
  DEMO_CLIENT,
  ...Array.from({ length: 40 }).map((_, i) => {
    const gender = chance(0.5) ? "female" : "male";
    const first = gender === "male" ? pick(MALE) : pick(FEMALE);
    const last = pick(LAST);
    const country = pick(COUNTRIES);
    return {
      id: `cl_${(i + 1).toString().padStart(3, "0")}`,
      displayName: first,
      fullName: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@demo.indiatherapist.com`,
      country: country.code,
      timezone: country.timezone,
      currency: country.currency,
      avatarUrl: avatarUrl(`${first}-${last}-${i}`, gender),
      joinedAt: addMinutesISO(new Date().toISOString(), -int(1, 300) * 24 * 60),
      savedTherapistIds: [],
      recentlyViewedIds: [],
    } as ClientProfile;
  }),
];

// ---- Appointments for the demo client (spec §16, acceptance scenarios) -----
function makeAppointments(): Appointment[] {
  const appts: Appointment[] = [];
  const now = Date.now();
  const approved = PUBLISHED_THERAPISTS;

  // Upcoming (soon — within 2 hours so "Join" is demonstrable)
  const t1 = approved[4];
  appts.push({
    id: "ap_1001",
    therapistId: t1.id,
    clientId: DEMO_CLIENT.id,
    startISO: new Date(now + 40 * 60000).toISOString(),
    durationMinutes: 60,
    sessionType: "individual",
    format: "video",
    status: "upcoming",
    paymentStatus: "paid",
    priceUSD: t1.pricing.find((p) => p.duration === 60)?.individualFeeUSD ?? 60,
    currency: "USD",
    createdAt: addMinutesISO(new Date().toISOString(), -3 * 24 * 60),
    clientTimezone: DEMO_CLIENT.timezone,
    intakeSummary: "Returning client. Focus: work-related anxiety and sleep.",
  });

  // Upcoming (next week)
  const t2 = approved[11];
  appts.push({
    id: "ap_1002",
    therapistId: t2.id,
    clientId: DEMO_CLIENT.id,
    startISO: new Date(now + 6 * 24 * 60 * 60000).toISOString(),
    durationMinutes: 45,
    sessionType: "individual",
    format: "video",
    status: "upcoming",
    paymentStatus: "paid",
    priceUSD: t2.pricing[0].individualFeeUSD,
    currency: "USD",
    createdAt: addMinutesISO(new Date().toISOString(), -1 * 24 * 60),
    clientTimezone: DEMO_CLIENT.timezone,
  });

  // Completed (eligible for review)
  const t3 = approved[23];
  appts.push({
    id: "ap_0900",
    therapistId: t3.id,
    clientId: DEMO_CLIENT.id,
    startISO: new Date(now - 10 * 24 * 60 * 60000).toISOString(),
    durationMinutes: 60,
    sessionType: "individual",
    format: "video",
    status: "completed",
    paymentStatus: "paid",
    priceUSD: 60,
    currency: "USD",
    createdAt: addMinutesISO(new Date().toISOString(), -14 * 24 * 60),
    clientTimezone: DEMO_CLIENT.timezone,
    reviewId: "rv_demo",
  });
  // Another completed, no review yet
  const t4 = approved[2];
  appts.push({
    id: "ap_0901",
    therapistId: t4.id,
    clientId: DEMO_CLIENT.id,
    startISO: new Date(now - 24 * 24 * 60 * 60000).toISOString(),
    durationMinutes: 45,
    sessionType: "individual",
    format: "video",
    status: "completed",
    paymentStatus: "paid",
    priceUSD: 45,
    currency: "USD",
    createdAt: addMinutesISO(new Date().toISOString(), -30 * 24 * 60),
    clientTimezone: DEMO_CLIENT.timezone,
  });
  // Cancelled (refunded)
  appts.push({
    id: "ap_0800",
    therapistId: approved[7].id,
    clientId: DEMO_CLIENT.id,
    startISO: new Date(now - 40 * 24 * 60 * 60000).toISOString(),
    durationMinutes: 60,
    sessionType: "individual",
    format: "video",
    status: "cancelled",
    paymentStatus: "refunded",
    priceUSD: 60,
    currency: "USD",
    createdAt: addMinutesISO(new Date().toISOString(), -44 * 24 * 60),
    clientTimezone: DEMO_CLIENT.timezone,
  });

  // Appointments for OTHER clients against demo therapist (for therapist dashboard)
  return appts;
}
export const SEED_APPOINTMENTS = makeAppointments();

// The "demo therapist" whose dashboard we show = first published therapist
export const DEMO_THERAPIST = PUBLISHED_THERAPISTS[4];

// Appointments on the demo therapist's calendar (mixed clients)
export const THERAPIST_SEED_APPOINTMENTS: Appointment[] = (() => {
  const out: Appointment[] = [...SEED_APPOINTMENTS.filter((a) => a.therapistId === DEMO_THERAPIST.id)];
  const now = Date.now();
  for (let i = 0; i < 14; i++) {
    const client = CLIENTS[int(1, CLIENTS.length - 1)];
    const future = chance(0.55);
    const offsetDays = future ? int(0, 12) : -int(1, 40);
    const hour = int(9, 19);
    const d = new Date(now + offsetDays * 24 * 60 * 60000);
    d.setUTCHours(hour, 0, 0, 0);
    out.push({
      id: `ap_t${(i + 1).toString().padStart(3, "0")}`,
      therapistId: DEMO_THERAPIST.id,
      clientId: client.id,
      startISO: d.toISOString(),
      durationMinutes: pick([45, 60]),
      sessionType: chance(0.2) ? "couples" : "individual",
      format: "video",
      status: future ? "upcoming" : chance(0.85) ? "completed" : "cancelled",
      paymentStatus: future ? "paid" : chance(0.85) ? "paid" : "refunded",
      priceUSD: pick([45, 60, 75]),
      currency: "USD",
      createdAt: addMinutesISO(d.toISOString(), -int(1, 10) * 24 * 60),
      clientTimezone: client.timezone,
      intakeSummary: future && chance(0.5) ? "First session. Exploring stress and sleep." : undefined,
    });
  }
  return out;
})();

// ---- Reviews ---------------------------------------------------------------
export const REVIEWS: Review[] = (() => {
  const out: Review[] = [
    {
      id: "rv_demo",
      therapistId: PUBLISHED_THERAPISTS[23].id,
      appointmentId: "ap_0900",
      overall: 5,
      communication: 5,
      professionalism: 5,
      comfort: 5,
      scheduling: 4,
      text: "Felt genuinely heard from the very first session. Easy to talk to.",
      anonymous: true,
      state: "published",
      createdAt: addMinutesISO(new Date().toISOString(), -8 * 24 * 60),
    },
  ];
  // generic published reviews across therapists
  for (let i = 0; i < 60; i++) {
    const t = pick(PUBLISHED_THERAPISTS.filter((x) => !x.isNew));
    out.push({
      id: `rv_${(i + 1).toString().padStart(3, "0")}`,
      therapistId: t.id,
      appointmentId: `ap_seed_${i}`,
      overall: int(4, 5),
      communication: int(4, 5),
      professionalism: int(4, 5),
      comfort: int(4, 5),
      scheduling: int(3, 5),
      text: pick(REVIEW_LINES),
      anonymous: chance(0.7),
      state: chance(0.1) ? "pending_moderation" : "published",
      createdAt: addMinutesISO(new Date().toISOString(), -int(2, 120) * 24 * 60),
      flagged: chance(0.05),
    });
  }
  return out;
})();

// ---- Payments / refunds / payouts ------------------------------------------
export const PAYMENTS: Payment[] = SEED_APPOINTMENTS.filter((a) => a.paymentStatus !== "cancelled").map((a, i) => ({
  id: `pay_${(i + 1).toString().padStart(4, "0")}`,
  appointmentId: a.id,
  clientId: a.clientId,
  therapistId: a.therapistId,
  grossUSD: a.priceUSD,
  taxUSD: Math.round(a.priceUSD * 0.05 * 100) / 100,
  totalUSD: Math.round(a.priceUSD * 1.05 * 100) / 100,
  currency: a.currency,
  method: pick(["card", "upi", "apple_pay", "google_pay"]),
  status: a.paymentStatus,
  createdAt: a.createdAt,
}));

export const REFUNDS: Refund[] = [
  {
    id: "rf_0001",
    paymentId: PAYMENTS.find((p) => p.status === "refunded")?.id ?? "pay_0005",
    amountUSD: 60,
    type: "full",
    status: "completed",
    reason: "Cancelled more than 24h before session",
    createdAt: addMinutesISO(new Date().toISOString(), -38 * 24 * 60),
  },
];

export const PAYOUTS: Payout[] = [
  { id: "po_01", therapistId: DEMO_THERAPIST.id, amountUSD: 1248, status: "paid", periodLabel: "Oct 2026", scheduledFor: "2026-11-05T00:00:00Z" },
  { id: "po_02", therapistId: DEMO_THERAPIST.id, amountUSD: 1536, status: "paid", periodLabel: "Nov 2026", scheduledFor: "2026-12-05T00:00:00Z" },
  { id: "po_03", therapistId: DEMO_THERAPIST.id, amountUSD: 612, status: "available", periodLabel: "Dec 2026 (to date)", scheduledFor: "2027-01-05T00:00:00Z" },
  { id: "po_04", therapistId: DEMO_THERAPIST.id, amountUSD: 180, status: "pending", periodLabel: "Dec 2026 (pending clearance)", scheduledFor: "2027-01-05T00:00:00Z" },
];

// ---- Therapist applications & verification pipeline ------------------------
const STAGE_NAMES = [
  "Documents received",
  "Document quality checks",
  "Information extraction",
  "Name comparison",
  "Qualification extraction",
  "Registration number extraction",
  "Institution identification",
  "Date validation",
  "Duplicate detection",
  "Claimed experience comparison",
  "Missing-information detection",
  "Manual verification required",
];

function makeApplication(i: number): TherapistApplication {
  const gender = chance(0.5) ? "female" : "male";
  const first = gender === "male" ? pick(MALE) : pick(FEMALE);
  const last = pick(LAST);
  const category = pick(CATEGORIES);
  const states: VerificationState[] = [
    "submitted","automated_screening","human_review_required","additional_documents_required",
    "human_review_required","automated_screening","approved","rejected",
  ];
  const state = states[i % states.length];
  const missing = state === "additional_documents_required";
  const claimedYears = int(2, 20);
  const extractedYears = chance(0.7) ? claimedYears : claimedYears - int(1, 4);

  return {
    id: `app_${(i + 1).toString().padStart(3, "0")}`,
    therapistId: `pend_${i}`,
    displayName: `${chance(0.5) ? "Dr. " : ""}${first} ${last}`,
    category,
    country: pick(COUNTRIES).code,
    languages: ["en", ...pickN(LANGUAGES.slice(1).map((l) => l.code), int(1, 2))],
    specialization: pick(CONCERNS).label,
    submittedAt: addMinutesISO(new Date().toISOString(), -int(1, 40) * 24 * 60),
    state,
    missingDocuments: missing,
    assignedReviewer: chance(0.5) ? pick(["R. Menon", "S. Pillai", "A. Banerjee"]) : undefined,
    documents: [
      { id: `d1_${i}`, type: "identity", fileName: "government-id.pdf", sizeKb: int(200, 900), uploadedAt: "2026-11-20T00:00:00Z", status: "received" },
      { id: `d2_${i}`, type: "degree", fileName: "degree-certificate.pdf", sizeKb: int(300, 1200), uploadedAt: "2026-11-20T00:00:00Z", status: chance(0.8) ? "verified" : "flagged" },
      { id: `d3_${i}`, type: "registration", fileName: "registration-proof.pdf", sizeKb: int(200, 800), uploadedAt: "2026-11-20T00:00:00Z", status: missing ? "pending" : "received" },
    ],
    qualifications: [{ id: `q_${i}`, degree: pick(DEGREES), specialization: pick(CONCERNS).label, institution: pick(INSTITUTIONS), graduationYear: 2026 - claimedYears - 2 }],
    registrations: [{ id: `r_${i}`, authority: pick(REGISTRATION_AUTHORITIES), number: `REG-${int(10000, 99999)}`, verified: state === "approved" }],
    verification: {
      applicationId: `app_${i}`,
      confidence: int(58, 96),
      requiresHumanReview: ["human_review_required", "submitted", "automated_screening"].includes(state),
      stages: STAGE_NAMES.map((s, si) => {
        let status: "pending" | "pass" | "warn" | "fail" = "pass";
        if (s === "Claimed experience comparison" && extractedYears !== claimedYears) status = "warn";
        if (s === "Missing-information detection" && missing) status = "fail";
        if (s === "Manual verification required") status = state === "approved" ? "pass" : "pending";
        if (si > 7 && state === "submitted") status = "pending";
        return {
          stage: s,
          status,
          detail:
            s === "Claimed experience comparison"
              ? `Claimed ${claimedYears} yrs; documents support ~${extractedYears} yrs`
              : status === "fail"
              ? "Registration proof not yet provided"
              : status === "pending"
              ? "Awaiting automated or human step"
              : "No discrepancies detected",
          claimed: s === "Claimed experience comparison" ? `${claimedYears} years` : undefined,
          extracted: s === "Claimed experience comparison" ? `${extractedYears} years` : undefined,
        };
      }),
    },
    history: [
      { at: addMinutesISO(new Date().toISOString(), -int(1, 40) * 24 * 60), event: "Application submitted" },
      { at: addMinutesISO(new Date().toISOString(), -int(1, 20) * 24 * 60), event: "Automated screening started" },
    ],
  };
}
export const APPLICATIONS: TherapistApplication[] = Array.from({ length: 24 }).map((_, i) => makeApplication(i));

// ---- Notifications ---------------------------------------------------------
export const SEED_NOTIFICATIONS: AppNotification[] = [
  { id: "n1", category: "appointment_reminder", title: "Session starting soon", body: `Your session with ${PUBLISHED_THERAPISTS[4].displayName} begins in under an hour.`, createdAt: addMinutesISO(new Date().toISOString(), -20), read: false, audience: "client" },
  { id: "n2", category: "appointment_confirmation", title: "Booking confirmed", body: "Your session next week is confirmed. A reminder will follow.", createdAt: addMinutesISO(new Date().toISOString(), -1 * 24 * 60), read: false, audience: "client" },
  { id: "n3", category: "payment", title: "Payment receipt", body: "Payment of $63.00 received. Receipt available in Payments.", createdAt: addMinutesISO(new Date().toISOString(), -1 * 24 * 60), read: true, audience: "client" },
  { id: "n4", category: "message", title: "New message", body: `${PUBLISHED_THERAPISTS[11].displayName} replied to your question.`, createdAt: addMinutesISO(new Date().toISOString(), -3 * 60), read: false, audience: "client" },
  { id: "n5", category: "platform", title: "Updated Privacy Policy", body: "We've updated our Privacy Policy. Please review and acknowledge.", createdAt: addMinutesISO(new Date().toISOString(), -2 * 24 * 60), read: true, audience: "client" },
  { id: "n6", category: "verification", title: "Verification approved", body: "Your credentials were approved. Your profile is now live.", createdAt: addMinutesISO(new Date().toISOString(), -30 * 24 * 60), read: true, audience: "therapist" },
  { id: "n7", category: "appointment_confirmation", title: "New booking", body: "A new client booked a session for this week.", createdAt: addMinutesISO(new Date().toISOString(), -5 * 60), read: false, audience: "therapist" },
  { id: "n8", category: "payment", title: "Payout processed", body: "Your November payout has been marked paid.", createdAt: addMinutesISO(new Date().toISOString(), -6 * 24 * 60), read: true, audience: "therapist" },
];

// ---- Conversations ---------------------------------------------------------
export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: "cv1",
    clientId: DEMO_CLIENT.id,
    therapistId: PUBLISHED_THERAPISTS[11].id,
    subject: "Before our session",
    appointmentId: "ap_1002",
    lastMessageAt: addMinutesISO(new Date().toISOString(), -3 * 60),
    unread: 1,
    messages: [
      { id: "m1", conversationId: "cv1", senderRole: "client", text: "Hi, looking forward to our session next week.", sentAt: addMinutesISO(new Date().toISOString(), -5 * 60), read: true },
      { id: "m2", conversationId: "cv1", senderRole: "therapist", text: "Hello Ananya, thank you. Is there anything you'd like to focus on first?", sentAt: addMinutesISO(new Date().toISOString(), -3 * 60), read: false },
    ],
  },
  {
    id: "cv2",
    clientId: DEMO_CLIENT.id,
    withSupport: true,
    subject: "Rescheduling help",
    lastMessageAt: addMinutesISO(new Date().toISOString(), -2 * 24 * 60),
    unread: 0,
    messages: [
      { id: "m3", conversationId: "cv2", senderRole: "client", text: "Can I move a session to the evening?", sentAt: addMinutesISO(new Date().toISOString(), -2 * 24 * 60 - 20), read: true },
      { id: "m4", conversationId: "cv2", senderRole: "support", text: "Of course — you can reschedule from My Sessions, or we can help here.", sentAt: addMinutesISO(new Date().toISOString(), -2 * 24 * 60), read: true },
    ],
  },
];

// ---- Support tickets -------------------------------------------------------
export const SUPPORT_TICKETS: SupportTicket[] = [
  { id: "tk_001", subject: "Payment showed pending", category: "payment", priority: "high", status: "in_progress", createdAt: addMinutesISO(new Date().toISOString(), -1 * 24 * 60), requesterRole: "client", assignedTo: "S. Pillai", messages: [{ from: "Client", text: "My payment is stuck on pending.", at: addMinutesISO(new Date().toISOString(), -1 * 24 * 60) }] },
  { id: "tk_002", subject: "Can't join video room", category: "technical", priority: "urgent", status: "escalated", createdAt: addMinutesISO(new Date().toISOString(), -3 * 60), requesterRole: "client", messages: [{ from: "Client", text: "The Join button does nothing.", at: addMinutesISO(new Date().toISOString(), -3 * 60) }] },
  { id: "tk_003", subject: "Update my bank details", category: "payment", priority: "medium", status: "open", createdAt: addMinutesISO(new Date().toISOString(), -5 * 24 * 60), requesterRole: "therapist", messages: [{ from: "Therapist", text: "How do I update payout details?", at: addMinutesISO(new Date().toISOString(), -5 * 24 * 60) }] },
  { id: "tk_004", subject: "Booking time looks wrong", category: "booking", priority: "low", status: "resolved", createdAt: addMinutesISO(new Date().toISOString(), -10 * 24 * 60), requesterRole: "client", messages: [{ from: "Client", text: "The time shows differently.", at: addMinutesISO(new Date().toISOString(), -10 * 24 * 60) }, { from: "Support", text: "Times now display in your timezone.", at: addMinutesISO(new Date().toISOString(), -9 * 24 * 60) }] },
];

export const SAFETY_REPORTS: SafetyReport[] = [
  { id: "sr_01", type: "content", status: "reviewing", summary: "Review flagged for possibly identifying information.", createdAt: addMinutesISO(new Date().toISOString(), -1 * 24 * 60), restricted: true },
  { id: "sr_02", type: "misconduct", status: "new", summary: "Client reported concern about a session. Restricted workflow.", createdAt: addMinutesISO(new Date().toISOString(), -4 * 60), restricted: true },
];

// ---- Acquisition funnels (synthetic aggregate only, spec §29) --------------
export const THERAPIST_FUNNEL: AcquisitionEvent[] = [
  { source: "all", stage: "Landing page visit", count: 8420 },
  { source: "all", stage: "Registration started", count: 2110 },
  { source: "all", stage: "Application started", count: 1340 },
  { source: "all", stage: "Application completed", count: 712 },
  { source: "all", stage: "Credential review", count: 540 },
  { source: "all", stage: "Approved", count: 388 },
  { source: "all", stage: "Published", count: 371 },
  { source: "all", stage: "First booking", count: 263 },
];
export const CLIENT_FUNNEL: AcquisitionEvent[] = [
  { source: "all", stage: "Landing page visit", count: 41250 },
  { source: "all", stage: "Therapist discovery", count: 23800 },
  { source: "all", stage: "Registration", count: 7640 },
  { source: "all", stage: "Booking started", count: 3980 },
  { source: "all", stage: "Payment completed", count: 2870 },
  { source: "all", stage: "Session completed", count: 2510 },
  { source: "all", stage: "Repeat booking", count: 1340 },
];
export const ACQUISITION_SOURCES = [
  { source: "Organic search", clients: 3120, therapists: 142, spend: 0 },
  { source: "Google Ads", clients: 1980, therapists: 88, spend: 14200 },
  { source: "Referrals", clients: 1240, therapists: 61, spend: 0 },
  { source: "Direct traffic", clients: 860, therapists: 40, spend: 0 },
  { source: "Social media", clients: 740, therapists: 34, spend: 3100 },
  { source: "Professional networks", clients: 0, therapists: 46, spend: 0 },
  { source: "Recruitment campaigns", clients: 0, therapists: 58, spend: 5400 },
];

// ---- Audit log -------------------------------------------------------------
export const AUDIT_EVENTS: AuditEvent[] = [
  { id: "au1", actorRole: "verification_admin", actor: "R. Menon", action: "Approved application", target: "app_007", reason: "All checks passed; registration verified", at: addMinutesISO(new Date().toISOString(), -2 * 24 * 60) },
  { id: "au2", actorRole: "finance_admin", actor: "A. Banerjee", action: "Processed refund", target: "rf_0001", reason: "Cancelled within policy window", at: addMinutesISO(new Date().toISOString(), -3 * 24 * 60) },
  { id: "au3", actorRole: "support_admin", actor: "S. Pillai", action: "Removed review", target: "rv_045", reason: "Contained identifying information", at: addMinutesISO(new Date().toISOString(), -4 * 24 * 60) },
  { id: "au4", actorRole: "super_admin", actor: "Platform Owner", action: "Updated platform commission", target: "commission", reason: "Quarterly review", at: addMinutesISO(new Date().toISOString(), -6 * 24 * 60) },
  { id: "au5", actorRole: "verification_admin", actor: "R. Menon", action: "Requested additional documents", target: "app_004", reason: "Registration proof missing", at: addMinutesISO(new Date().toISOString(), -1 * 24 * 60) },
];

// ---- Packages & policies ---------------------------------------------------
export const SESSION_PACKAGES: SessionPackage[] = [
  { id: "pk_4", name: "4-session pack", sessions: 4, priceUSD: 220, validityDays: 120 },
  { id: "pk_8", name: "8-session pack", sessions: 8, priceUSD: 416, validityDays: 180 },
];

export const POLICY_VERSIONS: PolicyVersion[] = [
  { type: "terms", version: "3.1", effectiveDate: "2026-10-01" },
  { type: "privacy", version: "4.0", effectiveDate: "2026-12-01" },
  { type: "cancellation", version: "2.2", effectiveDate: "2026-08-15" },
  { type: "teletherapy", version: "1.4", effectiveDate: "2026-09-10" },
];

// ---- Admin overview metrics (derived/consistent) ---------------------------
export const ADMIN_METRICS = {
  registeredClients: 7640,
  therapistApplications: APPLICATIONS.length + 688,
  approvedTherapists: PUBLISHED_THERAPISTS.length,
  activeTherapists: Math.round(PUBLISHED_THERAPISTS.length * 0.82),
  pendingVerifications: APPLICATIONS.filter((a) => a.state !== "approved" && a.state !== "rejected").length + 40,
  availableAppointmentHours: 12840,
  bookedAppointments: 2870,
  completedSessions: 2510,
  cancelledSessions: 214,
  marketplaceBookingValueUSD: 184600,
  platformRevenueUSD: 36920,
  therapistEarningsUSD: 147680,
  refundVolumeUSD: 6240,
  repeatBookingRate: 0.47,
  reviewQueue: REVIEWS.filter((r) => r.state === "pending_moderation").length,
  supportTickets: SUPPORT_TICKETS.filter((t) => t.status !== "resolved").length,
};

export const PLATFORM_COMMISSION_PCT = 20; // demonstration-only, configurable
