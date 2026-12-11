# Screen Inventory

Routes use `HashRouter`, e.g. `…/indiatherapist-futuristic/#/therapists`.

## Public (`/`)
| Route | Screen |
|---|---|
| `/` | Home / landing |
| `/therapists` | Marketplace (search, filter, sort, grid/list, compare) |
| `/therapists/:slug` | Therapist public profile + booking panel |
| `/services`, `/services/:id` | Services & service detail |
| `/how-it-works` | How it works |
| `/about` | About |
| `/join-as-therapist` | For therapists (recruitment) |
| `/resources`, `/resources/:slug` | Resources & article |
| `/privacy`, `/terms`, `/cancellation-policy` | Legal |
| `/urgent-help` | Crisis resources |
| `*` | Not found |

## Auth
`/login`, `/register`, `/verify-email`, `/verify-phone`, `/forgot-password`, `/reset-password`, `/accept-policies`

## Client (`/client/*`)
Onboarding, Home, Explore, Matching, Compare, Saved, Booking, Checkout, Payment result, Booking confirmation, Sessions, Session detail, Reschedule, Cancel, Waiting room, Video, Review session, Messages, Notifications, Payments, Support, Settings.

## Therapist (`/professional/*`)
Register, Onboarding, Application status, Dashboard, Calendar, Availability, Appointments, Appointment detail, Clients, Messages, Public profile, Services & pricing, Reviews, Earnings, Payouts, Verification, Notifications, Settings, Support.

## Admin (`/admin/*`)
Dashboard (overview), Applications, Application detail, Verification pipeline, Therapists, Clients, Appointments, Payments, Refunds, Payouts, Reviews (moderation), Complaints & safety, Support, Categories, Pricing, Commissions, Content, Acquisition, Analytics, Policies, Permissions, Audit logs, Settings.

> Role is switched via the **Demo controls** panel (bottom-left) or by logging in; each portal has its own sidebar + mobile bottom navigation.
