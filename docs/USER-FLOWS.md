# User Flows

## Client — find & book
1. **Discover:** Home → search or "Find my match".
2. **Match (optional):** Onboarding questionnaire → transparent matches with reasons.
3. **Browse:** Marketplace → filter (concern, language, gender, availability, price, format), sort, save, compare up to 3.
4. **Profile:** open a therapist → bio, approach, credentials, reviews, eligibility check for the current country.
5. **Book:** session type & duration → date & time (shown in the client's timezone) → optional intake (with a crisis-safety check) → review.
   - *Simulated slot conflict:* a high-demand slot may be taken on continue; other details are preserved and alternatives are offered.
6. **Checkout:** method (card/UPI/Apple Pay/Google Pay), coupon, currency, taxes → **Pay & confirm** (duplicate-payment prevented).
7. **Outcome:** payment result reflects the chosen demo scenario → confirmation (add-to-calendar `.ics`, receipt).
8. **Attend:** Sessions → waiting room (device checks) → simulated video (connection states, chat, controls) → end.
9. **Reflect:** review with sub-ratings, public/anonymous or private feedback (moderation applies).

## Client — manage
Reschedule / cancel (policy-aware refund), messages, notifications, payments & refunds, settings (profile, notifications, privacy/data export & delete, security), rebook.

## Therapist — onboard & operate
1. **Apply:** account → category & registration → expertise → document upload → consent → submit.
2. **Track:** application status pipeline (submitted → automated screening → human review → approved).
3. **Build profile:** bio, philosophy, what-to-expect, specialties, pricing, availability → publish.
4. **Operate:** dashboard, calendar (week view), availability (hours, buffers, horizon, time off), appointments & detail (private notes), clients, messages.
5. **Get paid:** earnings (gross/commission/net, charts), payouts (history, method).
6. **Stay verified:** verification center (document status, registration renewal reminders).

## Admin — govern
1. **Overview:** KPIs, trends, and queues needing attention.
2. **Verify:** applications queue → application detail (automated stages with extracted-vs-claimed, confidence, human decision with reason) → audit-logged approve/reject/request-docs.
3. **Manage people:** therapist & client directories, roles & permissions (least-privilege matrix).
4. **Operate:** appointments, review moderation, complaints & safety (restricted), support tickets.
5. **Finance:** payments, refunds (process with reason), payouts (release/hold), commissions (configurable), pricing guardrails & packages.
6. **Platform:** categories/taxonomy, content, policies (versioned), analytics, acquisition funnels, audit logs, settings & feature flags.
