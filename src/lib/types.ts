// ============================================================================
// India Therapist 2.0 — Shared frontend data models (spec §34)
// These are pure UI/contract types. No database, no persistence of real data.
// They define clean future integration contracts and keep public data
// cleanly separated from sensitive private information.
// ============================================================================

export type UserRole =
  | "guest"
  | "client"
  | "therapist_applicant"
  | "therapist"
  | "support_admin"
  | "verification_admin"
  | "finance_admin"
  | "super_admin";

export type ThemeMode = "light" | "dark";

export interface User {
  id: string;
  role: UserRole;
  displayName: string;
  email: string;
  avatarUrl?: string;
}

// ----------------------------------------------------------------------------
// Taxonomy primitives
// ----------------------------------------------------------------------------
export interface Specialty {
  id: string;
  label: string;
  group: "concern" | "service" | "approach";
  synonyms?: string[];
}

export interface Language {
  code: string;
  label: string;
  nativeLabel?: string;
}

export type ProfessionalCategory =
  | "clinical_psychologist"
  | "counseling_psychologist"
  | "psychotherapist"
  | "counselor"
  | "marriage_family_counselor"
  | "psychiatrist";

export interface CountryOption {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  dialCode: string;
  currency: string;
  timezone: string; // representative IANA zone
  flag: string;
}

export interface CurrencyPreference {
  code: string; // ISO 4217
  symbol: string;
  name: string;
  rateFromUSD: number; // demonstration FX only
}

// ----------------------------------------------------------------------------
// Client
// ----------------------------------------------------------------------------
export interface ClientPreferences {
  supportType: string[];
  concerns: string[];
  preferredLanguages: string[];
  preferredGender?: "any" | "female" | "male" | "nonbinary";
  sessionFormat: "individual" | "couples" | "either";
  preferredTimes: ("morning" | "afternoon" | "evening")[];
  country: string;
  timezone: string;
  priceRange: [number, number];
  priorExperience?: "none" | "some" | "experienced";
  wantsNriExperience: boolean;
  completed: boolean;
}

export interface ClientProfile {
  id: string;
  displayName: string;
  fullName: string;
  email: string;
  phone?: string;
  country: string;
  timezone: string;
  currency: string;
  avatarUrl?: string;
  joinedAt: string;
  preferences?: ClientPreferences;
  savedTherapistIds: string[];
  recentlyViewedIds: string[];
}

// ----------------------------------------------------------------------------
// Therapist
// ----------------------------------------------------------------------------
export type VerificationState =
  | "not_started"
  | "draft"
  | "submitted"
  | "automated_screening"
  | "additional_documents_required"
  | "human_review_required"
  | "approved"
  | "rejected"
  | "appeal_submitted"
  | "registration_expired"
  | "temporarily_suspended";

export interface ProfessionalQualification {
  id: string;
  degree: string;
  specialization: string;
  institution: string;
  graduationYear: number;
}

export interface ProfessionalRegistration {
  id: string;
  authority: string;
  number: string; // masked in public views
  expiresOn?: string;
  verified: boolean;
}

export interface CredentialDocument {
  id: string;
  type:
    | "identity"
    | "degree"
    | "registration"
    | "training"
    | "experience"
    | "insurance"
    | "other";
  fileName: string;
  sizeKb: number;
  uploadedAt: string;
  status: "pending" | "received" | "flagged" | "verified";
}

export interface ServicePricing {
  duration: 30 | 45 | 60 | 90;
  individualFeeUSD: number;
  couplesFeeUSD?: number;
}

export interface JurisdictionEligibility {
  countryCode: string;
  eligible: boolean;
  note?: string;
}

export interface TherapistPublicProfile {
  id: string;
  slug: string;
  displayName: string;
  title: string;
  category: ProfessionalCategory;
  photoUrl: string;
  gender: "female" | "male" | "nonbinary";
  verified: boolean;
  verificationState: VerificationState;
  yearsExperience: number;
  languages: string[];
  concerns: string[]; // specialty ids
  approaches: string[];
  shortBio: string;
  bio: string;
  philosophy: string;
  whatToExpect: string;
  clientPopulations: string[];
  nriExperience: boolean;
  couplesExperience: boolean;
  pricing: ServicePricing[];
  currency: string;
  rating: number; // 0 when new
  reviewCount: number;
  completedSessions: number;
  isNew: boolean;
  acceptingNewClients: boolean;
  nextAvailableISO: string; // UTC
  timezone: string;
  eligibility: JurisdictionEligibility[];
  introVideo?: boolean;
  registrations: { authority: string; verified: boolean }[];
  qualifications: { degree: string; institution: string; year: number }[];
  published: boolean;
}

// ----------------------------------------------------------------------------
// Availability & appointments
// ----------------------------------------------------------------------------
export interface AvailabilityRule {
  weekday: number; // 0=Sun
  startMinutes: number; // minutes from midnight (therapist local)
  endMinutes: number;
}

export interface AvailabilityException {
  dateISO: string;
  type: "blocked" | "holiday" | "vacation" | "override";
  note?: string;
}

export interface AppointmentSlot {
  startISO: string; // UTC
  durationMinutes: number;
  available: boolean;
}

export type AppointmentStatus =
  | "upcoming"
  | "completed"
  | "cancelled"
  | "rescheduled"
  | "no_show_client"
  | "no_show_therapist";

export type PaymentStatus =
  | "paid"
  | "pending"
  | "failed"
  | "refunded"
  | "partially_refunded"
  | "cancelled";

export interface Appointment {
  id: string;
  therapistId: string;
  clientId: string;
  startISO: string; // UTC
  durationMinutes: number;
  sessionType: "individual" | "couples";
  format: "video";
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  priceUSD: number;
  currency: string;
  createdAt: string;
  clientTimezone: string;
  intakeSummary?: string;
  reviewId?: string;
}

export interface BookingDraft {
  therapistId: string;
  sessionType: "individual" | "couples";
  durationMinutes: 30 | 45 | 60 | 90;
  dateISO?: string;
  startISO?: string;
  intake?: Record<string, string>;
  couponCode?: string;
  // Final amounts carried from the booking/checkout steps so the payment record,
  // confirmation and receipt all agree (spec §10, §15). Stored in USD basis.
  feeUSD?: number;
  discountUSD?: number;
  taxUSD?: number;
  totalUSD?: number;
  method?: "card" | "upi" | "apple_pay" | "google_pay";
}

// Therapist scheduling configuration a therapist can edit in the demo; the client
// booking view respects it so availability stays synchronized (spec §8).
export interface TherapistAvailabilityConfig {
  workdays: number[]; // 0=Sun … 6=Sat
  workStart: number; // local hour
  workEnd: number; // local hour
  buffer: number; // minutes between sessions
  minNoticeHours: number;
  horizonDays: number;
  blocked: string[]; // yyyy-mm-dd dates blocked off
  acceptingNewClients: boolean;
}

// ----------------------------------------------------------------------------
// Payments
// ----------------------------------------------------------------------------
export interface Payment {
  id: string;
  appointmentId: string;
  clientId: string;
  therapistId: string;
  grossUSD: number;
  taxUSD: number;
  totalUSD: number;
  currency: string;
  method: "card" | "upi" | "apple_pay" | "google_pay";
  status: PaymentStatus;
  createdAt: string;
}

export interface Refund {
  id: string;
  paymentId: string;
  amountUSD: number;
  type: "full" | "partial";
  status: "requested" | "processing" | "completed" | "rejected";
  reason?: string;
  createdAt: string;
}

export interface Payout {
  id: string;
  therapistId: string;
  amountUSD: number;
  status: "pending" | "available" | "processing" | "paid" | "failed" | "on_hold";
  periodLabel: string;
  scheduledFor: string;
}

// ----------------------------------------------------------------------------
// Reviews
// ----------------------------------------------------------------------------
export type ReviewState =
  | "draft"
  | "submitted"
  | "pending_moderation"
  | "published"
  | "rejected"
  | "removed";

export interface Review {
  id: string;
  therapistId: string;
  appointmentId: string;
  overall: number;
  communication: number;
  professionalism: number;
  comfort: number;
  scheduling: number;
  text?: string;
  anonymous: boolean;
  state: ReviewState;
  createdAt: string;
  flagged?: boolean;
  serviceTag?: string; // optional public service category label (spec §5.2)
}

// ----------------------------------------------------------------------------
// Messaging & notifications
// ----------------------------------------------------------------------------
export interface Message {
  id: string;
  conversationId: string;
  senderRole: "client" | "therapist" | "support" | "system";
  text: string;
  sentAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  clientId: string;
  therapistId?: string;
  withSupport?: boolean;
  subject: string;
  appointmentId?: string;
  lastMessageAt: string;
  unread: number;
  messages: Message[];
}

export type NotificationCategory =
  | "appointment_confirmation"
  | "appointment_reminder"
  | "reschedule"
  | "cancellation"
  | "payment"
  | "refund"
  | "message"
  | "platform"
  | "verification";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  audience: UserRole;
}

// ----------------------------------------------------------------------------
// Support, safety, consent, audit
// ----------------------------------------------------------------------------
export interface SupportTicket {
  id: string;
  subject: string;
  category: "booking" | "payment" | "therapist" | "technical" | "privacy";
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "in_progress" | "escalated" | "resolved";
  createdAt: string;
  requesterRole: UserRole;
  assignedTo?: string;
  messages: { from: string; text: string; at: string; internal?: boolean }[];
}

export interface SafetyReport {
  id: string;
  type: "misconduct" | "safety" | "content";
  status: "new" | "reviewing" | "actioned" | "closed";
  summary: string;
  createdAt: string;
  restricted: true;
}

export interface ConsentRecord {
  id: string;
  type:
    | "terms"
    | "privacy"
    | "teletherapy"
    | "marketing_email"
    | "marketing_promo"
    | "whatsapp"
    | "public_review";
  version: string;
  accepted: boolean;
  acceptedAt?: string;
}

export interface PolicyVersion {
  type: "terms" | "privacy" | "cancellation" | "teletherapy";
  version: string;
  effectiveDate: string;
}

export interface AuditEvent {
  id: string;
  actorRole: UserRole;
  actor: string;
  action: string;
  target: string;
  reason?: string;
  at: string;
}

// ----------------------------------------------------------------------------
// Therapist application & verification pipeline
// ----------------------------------------------------------------------------
export interface VerificationStageResult {
  stage: string;
  status: "pending" | "pass" | "warn" | "fail";
  detail: string;
  extracted?: string;
  claimed?: string;
}

export interface VerificationResult {
  applicationId: string;
  stages: VerificationStageResult[];
  confidence: number;
  requiresHumanReview: boolean;
}

export interface VerificationDecision {
  decision: "approved" | "rejected" | "needs_info";
  reason: string;
  by: string;
  at: string;
}

export interface TherapistApplication {
  id: string;
  therapistId: string;
  displayName: string;
  category: ProfessionalCategory;
  country: string;
  languages: string[];
  specialization: string;
  submittedAt: string;
  state: VerificationState;
  missingDocuments: boolean;
  assignedReviewer?: string;
  documents: CredentialDocument[];
  qualifications: ProfessionalQualification[];
  registrations: ProfessionalRegistration[];
  verification?: VerificationResult;
  history: { at: string; event: string }[];
}

// ----------------------------------------------------------------------------
// Acquisition analytics (synthetic aggregate only)
// ----------------------------------------------------------------------------
export interface AcquisitionEvent {
  source: string;
  stage: string;
  count: number;
}

export interface SessionPackage {
  id: string;
  name: string;
  sessions: number;
  priceUSD: number;
  validityDays: number;
}

// ----------------------------------------------------------------------------
// Demo payment scenario control
// ----------------------------------------------------------------------------
export type PaymentScenario =
  | "success"
  | "failed"
  | "pending"
  | "cancelled"
  | "booking_pending";
