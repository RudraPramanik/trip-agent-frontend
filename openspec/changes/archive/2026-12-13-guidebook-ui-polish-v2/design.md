## Context

See proposal.md — Why. Allowed edit root: `guideagent-frontend` only. Wire SSOT remains `docs/frontendGuide.md` + OpenAPI; visual SSOT `docs/feature_ui.md`; as-built snapshot `docs/app/system.md`. Trip detail already has hero, stop media slots, Eat, stay block, map selection, and list-first MapLibre. Home already has a full-bleed plan stage with resolve + stage readiness. Generate already has typewriter progress and clarification-as-fresh-POST. This change is presentation polish on those surfaces — not new HTTP.

## Goals / Non-Goals

**Goals:**

- Make trip detail feel like a published guidebook (day chapters, hierarchy, quieter non-owner chrome, reduced-motion-safe selection motion).
- Strengthen home first-viewport brand/composition without breaking resolve/readiness contracts.
- Calm generate into a brief ritual while keeping every PlanRequest field and SSE contract.
- Keep modular barrels, imagery honesty, and guest-unblocked Plan/Generate/trip detail.

**Non-Goals:**

- New endpoints, DTO fields, env vars, or `lib/api` domains
- Explore Nearby media density / nearby API / add-to-trip from Explore
- Chat shell, bookings, PDF export, new animation packages
- Backend media enrich reliability (Track B follow-up if needed later)

## Decisions

### 1. FE-only apply in three batches (trip → home → generate)

**Choice:** Implement in order: (1) trip guidebook layout, (2) plan-stage atmosphere, (3) compose brief ritual. Each batch must leave prior wire flows green (feature_ui preservation matrix).

**Why:** Trip is the durable artifact and yields the largest perceived jump; home is first-viewport demo energy; generate is last because contracts are already strong and risk of SSE regressions is higher.

**Alternatives considered:** Home-first for marketing wow — rejected because a polished landing into a still-admin trip undercuts Layla-class feel. Parallel all-surfaces — rejected for harder review/regression.

### 2. Prefer ADDED presentation requirements over rewriting wire specs

**Choice:** Delta specs add editorial/atmosphere/ritual requirements; existing trips/product-ui/planner wire requirements stay authoritative and unmodified unless a conflict appears during apply.

**Why:** Avoid archive churn on large MODIFIED blocks when behavior contracts are unchanged.

### 3. Atmosphere without inventing destination photos

**Choice:** Home stage may refine CSS atmosphere, typography, and spacing. Any photographic asset MUST be clearly non-claiming (decorative/stock with honest alt) unless an existing credited media read already supplies a destination image. Do not call destinations media on home just to decorate search.

**Why:** Imagery honesty in feature_ui; no new media API on Plan.

**Alternatives considered:** Prefetch destination area media after resolve — deferred; useful later but expands scope into quiet media coupling on home.

### 4. No new packages; reuse tokens, Fraunces, CSS motion classes

**Choice:** Extend `app/globals.css` motion utilities and existing shadcn primitives. Selection/list transitions stay CSS/`motion-safe` only.

**Why:** AGENTS.md package discipline; reduced-motion already used on hero shimmer.

### 5. Owner edit chrome vs reading chrome

**Choice:** Keep owner day-edit/add-stop functional; visually demote them relative to day chapters for non-owners (already hidden/disabled). Do not remove claim/delete affordances or invent new permission rules.

**Why:** Guidebook reading mode without weakening F6 edit contracts.

### 6. Docs snapshot at ship

**Choice:** Update `docs/feature_ui.md` polish notes and `docs/app/system.md` UI shell / trip detail bullets after batches land. Do not rewrite blueprint principles.

## Risks / Trade-offs

- **[Risk] Visual polish accidentally breaks SSE abort or readiness CTAs** → Mitigation: batch gates; Playwright MCP smoke per feature_ui matrix after each batch; no planner HTTP changes.
- **[Risk] Trip chapter layout fights Eat / stay / media slot density** → Mitigation: keep media slot size fixed; Eat stays under itinerary; chapters are headings/spacing only.
- **[Risk] Home atmosphere looks like fake destination photography** → Mitigation: honest alt / no venue claims; prefer abstract stage plane over stock city photos unless labelled.
- **[Trade-off] Explore deferred** → Acceptable; Explore wow needs media Track B more than CSS.

## Migration Plan

- No data migration. Ship behind normal FE deploy.
- Rollback: revert FE commit; no API coupling.
- Optional: archive after apply + docs snapshot; leave parent `free-media-map-guidebook` alone.
