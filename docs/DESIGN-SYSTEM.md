# Design System

A calm, trustworthy, distinctly-Indian-but-global aesthetic. Warm and human,
never clinical; professional enough to signal safety and credibility.

## Palette
| Token | Hex | Use |
|---|---|---|
| Forest (primary) | `#215B50` | Primary actions, brand, emphasis |
| Sage | `#C9E3D8` | Soft surfaces, chips, highlights |
| Cream | `#FAF7F0` | Light page background |
| Lavender | `#D9CBE7` | Accents, "new", gentle callouts |
| Ink | `#20312E` | Text / dark surfaces |
| Semantic | success / warning / danger / info | Status, with matching soft tints |

Light and dark themes are driven by CSS variables (`--page`, `--surface`,
`--border`, `--text`) toggled by a `dark` class on `<html>`.

## Typography
- **Headings:** Plus Jakarta Sans
- **Body:** Inter
- **Indic scripts:** Noto Sans

## Spacing, radius, elevation
- Generous whitespace; rounded-2xl/3xl cards; soft, low shadows (`shadow-card`, `shadow-lift`).
- Subtle motion (slide/fade), fully disabled under `prefers-reduced-motion`.

## Components (`components/ui.tsx`)
Button, Badge, Chip, StatusIndicator, Card, SectionHeading, Field, Input,
Textarea, Select, Checkbox, Switch, RadioGroup, Avatar (initials fallback),
RatingStars (shows a "New" badge instead of a fake score), Progress,
StepProgress, Tabs, SegmentedControl, Modal, ConfirmDialog (with optional reason),
EmptyState, ErrorState, Skeleton, Tooltip, Divider.

Dashboard kit (`components/kit.tsx`): PageTitle, StatCard, BarChart, LineChart,
Donut (all SVG), DataTable (responsive, typed columns), InfoRow, CardSection.

## Accessibility
- WCAG 2.2 AA color-contrast intent.
- Keyboard-navigable interactive elements and visible focus.
- Semantic landmarks and labelled controls.
- Reduced-motion support; status conveyed with text + icon, not color alone.

## Content & tone
- Supportive, plain language; no diagnosis, no "best therapist" claims.
- Transparent matching ("why this suggestion").
- Crisis help always reachable; a persistent demonstration ribbon prevents any
  impression that simulated activity is real.
