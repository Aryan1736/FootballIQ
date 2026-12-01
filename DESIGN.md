---
version: "alpha"
name: FootballIQ
description: Precision matchday command center design system for the FootballIQ full-stack football analytics platform.
---

## Overview

FootballIQ is a football analytics and matchday intelligence platform for fans and analysts tracking Europe's top five domestic leagues (Premier League, La Liga, Bundesliga, Serie A, Ligue 1), club form, squad depth, and player profiles.

### Design Direction: Precision Matchday Command Center
- **Identity:** A focused, dark-canvas matchday workspace where club crests, league tables, fixtures, and statistical panels take center stage.
- **Retained Strengths:** `#050608` near-black canvas, `Inter` typography, emerald primary accent (`#6EE7B7`), domain-specific W/D/L semantic indicators, and independent section loading.
- **Key Evolution (Proposed):** Move away from generic dark-SaaS glassmorphism (`rounded-3xl` + `shadow-2xl` on every card and bright emerald on every eyebrow) toward **crisp hairline surfaces**, **restrained accent usage**, **tabular numerals**, and **unified page shells** across all routes.

---

## Colors

```yaml
colors:
  primary: "#6EE7B7"
  primary-hover: "#A7F3D0"
  on-primary: "#050608"
  secondary: "#D4D4D8"
  muted: "#A1A1AA"
  canvas: "#050608"
  surface-card: "#0E1114"
  surface-nested: "#090B0E"
  surface-overlay: "#0B0E12"
  surface-hover: "#161B20"
  accent-soft: "#102820"
  text-primary: "#FFFFFF"
  status-win: "#6EE7B7"
  status-draw: "#FCD34D"
  status-loss: "#FDA4AF"
  status-info: "#7DD3FC"
  error-surface: "#2A1218"
  error-text: "#FFE4E6"
```

### Color Rules & Accent Discipline
- **Canvas (`#050608`):** Used exclusively for the root page background (`html`, `body`, `AppShell`).
- **Surface Stepping:** Separate hierarchy via surface value rather than heavy drop shadows:
  - Primary card: `#0E1114` (currently `bg-white/[0.04]` over `#050608`) with `1px` border `rgba(255, 255, 255, 0.10)`.
  - Nested tile / score pill: `#090B0E` (currently `bg-zinc-950/50`) with `1px` border `rgba(255, 255, 255, 0.06)`.
  - Floating overlay (`Navbar`, `LeagueSelector`, search dropdown): `#0B0E12` (`bg-zinc-950/95 backdrop-blur`).
- **Restrained Accent Usage (Proposed):**
  - Reserve `primary` (`#6EE7B7`) for primary CTAs (`Login`, `Create account`, active `FavoriteButton`), active league/selection highlights (`accent-soft` `#102820`), and positive metric highlights.
  - **Do not** color every section eyebrow bright emerald if it competes with interactive CTAs; use `muted` (`#A1A1AA`) for secondary metadata and reserve `primary` eyebrows for top-level page headers.
- **Contrast Minimum:** Every text/background pair must meet **WCAG AA (4.5:1)**. Never use `zinc-500` (`#71717a`) for essential readable data on `#0E1114`—use `muted` (`#A1A1AA`, ~6.9:1 on `#0E1114`).
- **Semantic Match Status:** Use `status-win` (`#6EE7B7`), `status-draw` (`#FCD34D`), and `status-loss` (`#FDA4AF`) strictly for W/D/L results, form badges, and goal-for/against comparisons.

---

## Typography

```yaml
typography:
  page-title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: "1.15"
    letterSpacing: "-0.025em"
  section-heading:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: "1.3"
    letterSpacing: "-0.015em"
  body-md:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: "1.6"
  eyebrow:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: "1.2"
    letterSpacing: "0.18em"
  stat-lg:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 900
    lineHeight: "1.1"
    fontFeature: "tnum"
  table-cell:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: "1.4"
    fontFeature: "tnum"
```

### Typography Rules
- **Tabular Numerals (`tabular-nums` / `tnum`):** Mandatory on all standings columns (`MP`, `W`, `D`, `L`, `GF`, `GA`, `GD`, `Pts`), match scores, kickoff times, and top-scorer goal counts so numbers align vertically.
- **Line Length & Truncation:** Cap header descriptions at `max-w-2xl`. Always apply `min-w-0` + `truncate` on club and player names inside flex/grid rows so long names (e.g., *Brighton & Hove Albion FC*) never push score pills off-center.

---

## Layout

```yaml
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
```

### Layout & Grid Rules
- **Page Container:** `max-w-7xl` (`1280px`) centered with `px-4 sm:px-6 lg:px-8` horizontal padding.
- **Unified Shell (Proposed):** All primary and detail routes (`Dashboard`, `StandingsPage`, `MatchesPage`, `TeamDetails`, `PlayerPage`) should render inside `AppShell` so users retain global `Navbar`, search, and league context everywhere. *(Currently `TeamDetails` and `PlayerPage` omit `Navbar` and `PlayerPage` uses `max-w-6xl`.)*
- **Dashboard Grid:** `grid-cols-1 xl:grid-cols-[1.35fr_0.9fr]` with `gap-6`:
  - Left column: `MyFootballIQ`, 3-column KPI strip (`grid-cols-1 md:grid-cols-3 gap-4`), `StandingsTable` (compact, top 6), `Upcoming Matches` (top 4).
  - Right column: `Top Scorers` (top 8), `Latest Results` (top 5).
- **Team Details Grid:** `grid-cols-1 xl:grid-cols-[1fr_0.9fr]` with `gap-6`:
  - Left column: `TeamAnalytics`, `Squad` table.
  - Right column: `TeamForm`, `Recent Matches`.
- **Responsive Breakpoints:** Mobile (`<640px`), Tablet (`640px–1023px`), Desktop (`>=1024px` `lg`, `>=1280px` `xl`).

---

## Elevation & Depth

- **Current Issue:** Almost every standard section card applies `shadow-2xl shadow-black/20`, flattening the distinction between static panels and floating menus.
- **Rule (Proposed):**
  - **Level 0 (Canvas):** `#050608` — no shadow.
  - **Level 1 (Cards & Tables):** `#0E1114` with `1px` border `rgba(255, 255, 255, 0.10)` — **no drop shadow**.
  - **Level 2 (Nested Tiles & Score Pills):** `#090B0E` with `1px` border `rgba(255, 255, 255, 0.06)` — no drop shadow.
  - **Level 3 (Sticky Navbar & Popovers):** `#0B0E12` with `backdrop-blur`, `1px` border `rgba(255, 255, 255, 0.10)`, and `shadow-2xl shadow-black/50`.
- **Layering (`z-index`):** Sticky `Navbar` at `z-40`; `LeagueSelector` listbox and Navbar search dropdown at `z-50`. Never apply `overflow-hidden` on `Navbar` or its inner flex rows so dropdowns are never clipped.

---

## Shapes

```yaml
rounded:
  sm: "8px"
  md: "16px"
  lg: "24px"
  full: "9999px"
```

### Shape Hierarchy
- **Primary Containers (`lg` / `24px` / `rounded-3xl`):** Outer section cards, hero club/player headers, sticky `Navbar`.
- **Nested Surfaces & Inputs (`md` / `16px` / `rounded-2xl`):** `MatchCard`, stat tiles, score boxes, auth form inputs, dropdown menus (`LeagueSelector`, search results), `EmptyState`.
- **Small Icon Frames (`sm` / `8px`–`12px`):** League/club icon badges inside dropdowns and search results.
- **Pills & Controls (`full` / `9999px` / `rounded-full`):** Buttons, nav tabs, search input, league trigger, status/count badges.

---

## Components

```yaml
components:
  page-shell:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-md}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.table-cell}"
    rounded: "{rounded.full}"
    padding: "{spacing.sm}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    typography: "{typography.table-cell}"
    rounded: "{rounded.full}"
    padding: "{spacing.sm}"
  button-secondary-hover:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.text-primary}"
  card-primary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  card-nested:
    backgroundColor: "{colors.surface-nested}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  dropdown-panel:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.xs}"
  dropdown-option-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  badge-win:
    backgroundColor: "{colors.status-win}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.xs}"
  badge-draw:
    backgroundColor: "{colors.status-draw}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.xs}"
  badge-loss:
    backgroundColor: "{colors.status-loss}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.xs}"
  kpi-info:
    backgroundColor: "{colors.surface-nested}"
    textColor: "{colors.status-info}"
    typography: "{typography.stat-lg}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  banner-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error-text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  text-muted-sample:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.muted}"
    typography: "{typography.eyebrow}"
```

### Component Implementation Specifications
- **Navbar:** Sticky `top-4 z-40`. Contains `/img.png` brand mark (`h-11 w-11` container, `scale-[2.2] object-contain`), segmented nav tabs (`Dashboard`, `Standings`, `Matches`), debounced search (`350ms` + `AbortController`), `LeagueSelector`, and auth controls. *Proposed:* Style `Logout` as `button-secondary` instead of `bg-white` so active nav tabs remain visually distinct. *Mobile Proposed:* Make mobile navbar non-sticky or compact below `lg:` to preserve vertical viewport space.
- **LeagueSelector & Dropdowns:** Custom `role="listbox"` menu (`z-50`) with league crest, name, country subtitle, emerald active dot, click-outside dismissal, `Escape` to close + return focus, and `ArrowUp`/`ArrowDown` keyboard navigation.
- **Search:** `h-11` pill input with `min-length: 2`, `350ms` debounce, and `z-50` dropdown showing crest/type badge, entity name, and type (`team`/`player`).
- **Buttons & Tabs:** Primary CTA uses `button-primary` (`#6EE7B7` on `#050608`). Segmented tabs (`Upcoming`/`Results`, nav links) use a `bg-white/5 p-1 rounded-full` track. Minimum touch target `h-10` (`40px`) on all interactive buttons.
- **StandingsTable:** Compact mode (Dashboard, top 6, hides `GF`/`GA`) and full mode (`StandingsPage`). Enforce `tabular-nums` on all numeric cells. *Mobile Proposed:* Hide `GF`/`GA` below `sm:` or pin `Pos` + `Club` so horizontal scrolling is minimized.
- **MatchCard & LatestResults:** 3-column grid (`grid-cols-[1fr_auto_1fr]`) with `shrink-0` center score/kickoff pill (`#090B0E`) and `tabular-nums` scores.
- **Team & Player Pages:** Hero header (`TeamDetails`, `PlayerPage`) with crest (`h-24 w-24 object-contain` inside `h-32 w-32` tile), club/bio metadata, `FavoriteButton`, and 2-column content below. *A11y Fix:* Replace clickable `<tr onClick>` in `TeamDetails` squad table with a `<Link>` or `<button>` inside the player cell.
- **TeamAnalytics & Charts:** Recharts `PieChart` donut (`#34d399` Wins, `#fbbf24` Draws, `#fb7185` Losses) with `#09090b` tooltip. *Proposed:* Add an inline W/D/L color legend below the chart so values are readable without hovering.
- **Forms & Auth Screens (`AuthPage`):** Split 2-column desktop layout (`lg:grid-cols-[0.95fr_1.05fr]`), `h-12 rounded-2xl` inputs with `focus:border-emerald-300`, `banner-error` for validation/API errors, and `h-12` full-width primary submit button.
- **Loading, Empty & Error States:**
  - Never block `AppShell` or `Navbar` with a full-page skeleton; each section renders its own height-matched `SectionCardSkeleton`.
  - `EmptyState` uses a dashed border (`border-dashed border-white/15`), concise title/description, and an optional **Retry** `button-secondary` (`onRetry`) for recoverable errors.

### Motion & Accessibility Rules
- **Motion:** Standardize transitions to `transition duration-150 ease-out`. Only animate `color`, `background-color`, `border-color`, `opacity`, and `transform` (e.g., `LeagueSelector` chevron `rotate-180`). Never apply scale-on-hover to cards or table rows.
- **Focus Visibility:** All interactive elements must include `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70`.
- **Reduced Motion:** Under `@media (prefers-reduced-motion: reduce)`, disable `animate-pulse` on skeletons and set transition durations to `0ms`.

---

## Do's and Don'ts

### Do
- **Do** use `tabular-nums` on every score, standings cell, kickoff time, and stat counter.
- **Do** load Dashboard and Team Details sections independently with local skeletons and `onRetry` recovery.
- **Do** keep `min-w-0` + `truncate` on team/player names in flex/grid rows.
- **Do** use `alt=""` on club crests paired with visible team names, and explicit `aria-label`s on icon-only or dropdown triggers.

### Don't
- **Don't** add `shadow-2xl` to standard cards or `backdrop-blur` to non-floating containers.
- **Don't** color every eyebrow, border, and badge bright emerald; preserve `#6EE7B7` for primary actions and active states.
- **Don't** block the entire page behind a single `Promise.all` skeleton.
- **Don't** use clickable `<tr onClick>` without keyboard-accessible `<button>` or `<Link>` semantics.
- **Don't** introduce external UI component libraries; implement all tokens with Tailwind CSS v4 and `index.css`.

---

## Open Design Decisions (For Review Before Redesign)

1. **Unified `AppShell` on Detail Pages:** Confirm whether `TeamDetails` and `PlayerPage` should render the full `Navbar` via `AppShell` or retain a minimal back-navigation bar.
2. **Legacy `App.css` Removal:** `frontend/src/App.css` contains unused Vite starter CSS (`.counter`, `.hero`, `#next-steps`) and should be deleted in the UI cleanup pass.
3. **Favicon Asset Optimization:** `frontend/public/img.png` is `1536×1024` (~2.27 MB) with large transparent margins (requiring `scale-[2.2]` in `Navbar`). Replacing it with a cropped square SVG/PNG will improve load weight and sharpness.
4. **Standings Zone Indicators:** Decide whether `StandingsTable` should display subtle left-border qualification/relegation markers per competition.
