// ============================================================================
// India Therapist 2.0 — Per-therapist reviews (spec §5)
// Each therapist gets its OWN deterministic review set (seeded by therapist id),
// a rating distribution that backs the displayed count, and sample cards for
// display/filter/sort/paging. Client-submitted published reviews from the store
// are merged in so moderation decisions reflect everywhere.
// ============================================================================
import type { Review, TherapistPublicProfile } from "./types";
import { concernLabel } from "./taxonomy";

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEXTS_5 = [
  "Felt genuinely heard from the very first session.",
  "Warm, practical and never rushed me. I always leave feeling lighter.",
  "So reassuring to talk with someone who understands the cultural side of things.",
  "Gave me tools I actually use day to day. Highly recommend.",
  "Patient, kind and deeply professional. The timezone scheduling was effortless.",
  "Helped me feel far less alone being so far from home.",
  "A safe, non-judgmental space. I finally feel like I'm making progress.",
];
const TEXTS_4 = [
  "Really helpful sessions; it took a couple to find our rhythm.",
  "Thoughtful and supportive. Scheduling across timezones worked well.",
  "Good listener and gave practical suggestions.",
  "Comfortable to talk to. Would have liked a few more evening slots.",
  "Professional and respectful throughout.",
];
const TEXTS_3 = [
  "Decent sessions overall; some felt a little general.",
  "Helpful at times. Still figuring out if it's the right fit.",
  "Okay experience — good listener, pacing could be better.",
];
const TEXTS_LOW = [
  "Not quite the right match for what I was looking for.",
  "Found it hard to connect, though communication was clear.",
];

const SERVICE_TAGS = ["Individual therapy", "Couples therapy", "Initial consultation"];

export interface RatingDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

function distributionMean(dist: RatingDistribution, count: number): number {
  if (count <= 0) return 0;
  return (5 * dist[5] + 4 * dist[4] + 3 * dist[3] + 2 * dist[2] + 1 * dist[1]) / count;
}

// Build an integer distribution over 1..5 that sums to `count` and whose weighted
// mean matches `avg` closely (spec §5.1 — the records must actually support the
// displayed count & rating). Starts from a gaussian shape, then nudges counts
// across adjacent buckets until the mean converges on the target.
export function buildDistribution(count: number, avg: number, _seed: number): RatingDistribution {
  const dist: RatingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (count <= 0) return dist;
  const sigma = 0.85;
  const weights = [1, 2, 3, 4, 5].map((s) => Math.exp(-((s - avg) ** 2) / (2 * sigma * sigma)));
  const sum = weights.reduce((a, b) => a + b, 0);
  const stars = [1, 2, 3, 4, 5] as const;
  const raw = stars.map((s, i) => (weights[i] / sum) * count);
  const floors = raw.map((r) => Math.floor(r));
  const allocated = floors.reduce((a, b) => a + b, 0);
  const remainders = raw.map((r, i) => ({ i, frac: r - floors[i] }));
  remainders.sort((a, b) => b.frac - a.frac);
  let remaining = count - allocated;
  for (let k = 0; remaining > 0; k++) {
    floors[remainders[k % remainders.length].i] += 1;
    remaining--;
    if (k > count + 10) break; // safety
  }
  stars.forEach((s, i) => { dist[s] = floors[i]; });

  // Converge the mean onto the target by moving single counts between neighbours.
  for (let guard = 0; guard < count * 4 + 20; guard++) {
    const m = distributionMean(dist, count);
    if (Math.abs(m - avg) <= 0.03) break;
    if (m < avg) {
      const s = ([1, 2, 3, 4] as const).find((x) => dist[x] > 0);
      if (s === undefined) break;
      dist[s]--; dist[(s + 1) as 2 | 3 | 4 | 5]++;
    } else {
      const s = ([5, 4, 3, 2] as const).find((x) => dist[x] > 0);
      if (s === undefined) break;
      dist[s]--; dist[(s - 1) as 1 | 2 | 3 | 4]++;
    }
  }
  return dist;
}

export interface TherapistReviewData {
  average: number; // headline (matches the therapist profile rating)
  count: number; // total reviews backing the headline
  distribution: RatingDistribution;
  cards: Review[]; // a representative, sorted-newest sample (plus live submissions)
  sampled: boolean; // true when count > cards.length
}

// Deterministic sample review records for a therapist.
function sampleCards(t: TherapistPublicProfile, dist: RatingDistribution, sampleSize: number): Review[] {
  const rng = mulberry32(hashSeed(t.id));
  const pool: number[] = [];
  ([5, 4, 3, 2, 1] as const).forEach((s) => {
    const n = Math.min(dist[s], sampleSize); // cap per-star contribution to the sample
    for (let i = 0; i < n; i++) pool.push(s);
  });
  // shuffle deterministically, then take sampleSize
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const take = pool.slice(0, sampleSize);
  const now = Date.now();
  const tag = (i: number) => SERVICE_TAGS[Math.floor(rng() * SERVICE_TAGS.length)] ?? SERVICE_TAGS[i % SERVICE_TAGS.length];
  return take.map((overall, i) => {
    const texts = overall === 5 ? TEXTS_5 : overall === 4 ? TEXTS_4 : overall === 3 ? TEXTS_3 : TEXTS_LOW;
    const daysAgo = 3 + Math.floor(rng() * 210);
    const withText = rng() > 0.18;
    const nudge = () => Math.max(1, Math.min(5, overall + (rng() > 0.6 ? 1 : 0)));
    return {
      id: `rv_${t.id}_${i}`,
      therapistId: t.id,
      appointmentId: `ap_sample_${t.id}_${i}`,
      overall,
      communication: nudge(),
      professionalism: nudge(),
      comfort: nudge(),
      scheduling: Math.max(1, Math.min(5, overall - (rng() > 0.7 ? 1 : 0))),
      text: withText ? texts[Math.floor(rng() * texts.length)] : undefined,
      anonymous: rng() > 0.35,
      state: "published",
      createdAt: new Date(now - daysAgo * 86400000).toISOString(),
      // service category stored on the ad-hoc field via text prefix is avoided;
      // we expose the tag separately through the card list order instead.
      flagged: false,
      serviceTag: tag(i),
    } as Review & { serviceTag?: string };
  });
}

export function therapistReviewData(
  t: TherapistPublicProfile,
  storeReviews: Review[],
  sampleSize = 24
): TherapistReviewData {
  // Client-submitted, published reviews for THIS therapist (live submissions).
  const live = storeReviews.filter((r) => r.therapistId === t.id && r.state === "published");
  const liveIds = new Set(live.map((r) => r.id));

  if (t.isNew || t.reviewCount === 0) {
    const count = live.length;
    const dist: RatingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    live.forEach((r) => {
      dist[Math.max(1, Math.min(5, Math.round(r.overall))) as 1 | 2 | 3 | 4 | 5]++;
    });
    const average = count ? live.reduce((s, r) => s + r.overall, 0) / count : 0;
    return { average, count, distribution: dist, cards: [...live], sampled: false };
  }

  const dist = buildDistribution(t.reviewCount, t.rating, hashSeed(t.id));
  // fold live submissions into the distribution/count
  live.forEach((r) => {
    dist[Math.max(1, Math.min(5, Math.round(r.overall))) as 1 | 2 | 3 | 4 | 5]++;
  });
  const count = t.reviewCount + live.length;
  // Headline average is derived from the distribution that actually backs it, so
  // the number and the bars never contradict each other (spec §5.1).
  const average = count ? Math.round(distributionMean(dist, count) * 10) / 10 : 0;

  const generated = sampleCards(t, buildDistribution(t.reviewCount, t.rating, hashSeed(t.id)), sampleSize).filter(
    (r) => !liveIds.has(r.id)
  );
  const cards = [...live, ...generated].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return {
    average,
    count,
    distribution: dist,
    cards,
    sampled: count > cards.length,
  };
}
