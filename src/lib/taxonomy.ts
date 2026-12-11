import type {
  Specialty,
  Language,
  CountryOption,
  CurrencyPreference,
  ProfessionalCategory,
} from "./types";

// ---- Therapy concerns (spec §7) --------------------------------------------
export const CONCERNS: Specialty[] = [
  { id: "anxiety", label: "Anxiety", group: "concern", synonyms: ["worry", "panic", "nervous"] },
  { id: "depression", label: "Depression", group: "concern", synonyms: ["low mood", "sadness"] },
  { id: "stress", label: "Stress & burnout", group: "concern", synonyms: ["burnout", "overwhelm"] },
  { id: "marriage", label: "Marriage & couples", group: "concern", synonyms: ["couples", "relationship"] },
  { id: "premarital", label: "Premarital counseling", group: "concern" },
  { id: "divorce", label: "Divorce & separation", group: "concern", synonyms: ["separation"] },
  { id: "breakups", label: "Breakups", group: "concern", synonyms: ["heartbreak"] },
  { id: "family", label: "Family relationships", group: "concern", synonyms: ["in-laws", "joint family"] },
  { id: "parenting", label: "Parenting", group: "concern" },
  { id: "grief", label: "Grief & loss", group: "concern", synonyms: ["bereavement"] },
  { id: "trauma", label: "Trauma", group: "concern", synonyms: ["ptsd", "abuse"] },
  { id: "loneliness", label: "Loneliness & homesickness", group: "concern", synonyms: ["isolation"] },
  { id: "nri", label: "NRI adjustment challenges", group: "concern", synonyms: ["relocation", "culture shock"] },
  { id: "visa", label: "Visa & immigration stress", group: "concern", synonyms: ["immigration"] },
  { id: "workplace", label: "Workplace stress", group: "concern", synonyms: ["career", "job"] },
  { id: "selfesteem", label: "Self-esteem", group: "concern", synonyms: ["confidence"] },
  { id: "lgbtqia", label: "LGBTQIA+ affirmative support", group: "concern", synonyms: ["queer", "gender"] },
  { id: "intimacy", label: "Intimacy & relationships", group: "concern", synonyms: ["sexual health"] },
  { id: "growth", label: "Personal growth", group: "concern", synonyms: ["self improvement"] },
];

// ---- Therapy approaches / methodologies ------------------------------------
export const APPROACHES: string[] = [
  "Cognitive Behavioral Therapy (CBT)",
  "Dialectical Behavior Therapy (DBT)",
  "Acceptance & Commitment Therapy (ACT)",
  "Psychodynamic therapy",
  "Humanistic / person-centred",
  "Mindfulness-based therapy",
  "Solution-focused brief therapy",
  "Emotionally Focused Therapy (EFT)",
  "Family systems therapy",
  "Trauma-informed care",
  "Narrative therapy",
  "Culturally-integrative therapy",
];

export const CLIENT_POPULATIONS = [
  "Young adults",
  "Adults",
  "Couples",
  "Families",
  "Students abroad",
  "Working professionals",
  "New parents",
  "Seniors",
];

// ---- Professional categories (spec §11) ------------------------------------
export const CATEGORY_LABELS: Record<ProfessionalCategory, string> = {
  clinical_psychologist: "Clinical Psychologist",
  counseling_psychologist: "Counseling Psychologist",
  psychotherapist: "Psychotherapist",
  counselor: "Counselor",
  marriage_family_counselor: "Marriage & Family Counselor",
  psychiatrist: "Psychiatrist",
};

export const CATEGORY_SCOPE: Record<ProfessionalCategory, string> = {
  clinical_psychologist:
    "Assessment and psychotherapy for a broad range of clinical concerns. Scope varies by jurisdiction.",
  counseling_psychologist:
    "Therapy focused on wellbeing, adjustment and life transitions.",
  psychotherapist: "Structured talk therapy across common concerns.",
  counselor: "Supportive counseling for specific life concerns.",
  marriage_family_counselor: "Relationship, couples and family-systems work.",
  psychiatrist: "Medical mental-health professional (medication scope varies by country).",
};

// ---- Languages (spec §32) --------------------------------------------------
export const LANGUAGES: Language[] = [
  { code: "en", label: "English" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "ml", label: "Malayalam", nativeLabel: "മലയാളം" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
  { code: "pa", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "or", label: "Odia", nativeLabel: "ଓଡ଼ିଆ" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو" },
];

// ---- Countries (spec §32) --------------------------------------------------
export const COUNTRIES: CountryOption[] = [
  { code: "IN", name: "India", dialCode: "+91", currency: "INR", timezone: "Asia/Kolkata", flag: "🇮🇳" },
  { code: "US", name: "United States", dialCode: "+1", currency: "USD", timezone: "America/New_York", flag: "🇺🇸" },
  { code: "CA", name: "Canada", dialCode: "+1", currency: "CAD", timezone: "America/Toronto", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", dialCode: "+44", currency: "GBP", timezone: "Europe/London", flag: "🇬🇧" },
  { code: "AU", name: "Australia", dialCode: "+61", currency: "AUD", timezone: "Australia/Sydney", flag: "🇦🇺" },
  { code: "SG", name: "Singapore", dialCode: "+65", currency: "SGD", timezone: "Asia/Singapore", flag: "🇸🇬" },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971", currency: "AED", timezone: "Asia/Dubai", flag: "🇦🇪" },
  { code: "DE", name: "Germany", dialCode: "+49", currency: "EUR", timezone: "Europe/Berlin", flag: "🇩🇪" },
  { code: "NZ", name: "New Zealand", dialCode: "+64", currency: "AUD", timezone: "Pacific/Auckland", flag: "🇳🇿" },
  { code: "QA", name: "Qatar", dialCode: "+974", currency: "AED", timezone: "Asia/Qatar", flag: "🇶🇦" },
];

// ---- Currencies (spec §15) -------------------------------------------------
export const CURRENCIES: CurrencyPreference[] = [
  { code: "USD", symbol: "$", name: "US Dollar", rateFromUSD: 1 },
  { code: "INR", symbol: "₹", name: "Indian Rupee", rateFromUSD: 83.2 },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rateFromUSD: 1.37 },
  { code: "GBP", symbol: "£", name: "British Pound", rateFromUSD: 0.79 },
  { code: "EUR", symbol: "€", name: "Euro", rateFromUSD: 0.92 },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", rateFromUSD: 1.52 },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", rateFromUSD: 1.35 },
  { code: "AED", symbol: "AED", name: "UAE Dirham", rateFromUSD: 3.67 },
];

export const SUPPORT_TYPES = [
  "I'm exploring therapy for the first time",
  "I've been to therapy before",
  "I'm supporting a partner or family member",
  "I need help with a specific situation",
  "I'm not sure yet",
];

export const REGISTRATION_AUTHORITIES = [
  "Rehabilitation Council of India (RCI)",
  "State Psychology Council",
  "British Psychological Society (BPS)",
  "American Psychological Association (APA)",
  "Canadian Psychological Association (CPA)",
  "Australian HPC (AHPRA)",
];

export function concernLabel(id: string): string {
  return CONCERNS.find((c) => c.id === id)?.label ?? id;
}

export function languageLabel(code: string): string {
  const l = LANGUAGES.find((x) => x.code === code);
  return l ? l.label : code;
}

export function countryByCode(code: string): CountryOption | undefined {
  return COUNTRIES.find((c) => c.code === code);
}

export function currencyByCode(code: string): CurrencyPreference {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

// Emergency / crisis resource placeholders (spec §31) — demonstration only,
// must be verified before any production use.
export const CRISIS_RESOURCES: Record<string, { label: string; value: string }[]> = {
  IN: [
    { label: "Tele-MANAS (Govt. of India)", value: "14416 / 1-800-891-4416" },
    { label: "KIRAN Mental Health Helpline", value: "1800-599-0019" },
  ],
  US: [
    { label: "988 Suicide & Crisis Lifeline", value: "988" },
    { label: "Crisis Text Line", value: "Text HOME to 741741" },
  ],
  GB: [{ label: "Samaritans", value: "116 123" }],
  CA: [{ label: "Talk Suicide Canada", value: "1-833-456-4566" }],
  AU: [{ label: "Lifeline Australia", value: "13 11 14" }],
  AE: [{ label: "Estijaba (Emergency)", value: "8001717" }],
  SG: [{ label: "SOS Singapore", value: "1-767" }],
  DEFAULT: [{ label: "Local emergency services", value: "Dial your country's emergency number" }],
};
