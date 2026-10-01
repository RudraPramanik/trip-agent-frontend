## Why

Process intake is already quieter (chip selection, get-places gate, no UUID or coordinate controls), but Plan → Compose → Trip still reads as a stacked-card hobby shell: thin brand in the nav, a teal marketing block for search, and form pages instead of a guided product journey. We need a frontend-only professional travel-product stage so the existing routes feel like one enterprise-grade planner, not a developer demo with nicer buttons.

## What Changes

- Elevate Home (`/`) into a full-bleed **plan stage**: brand-forward atmosphere, floating destination search, and a single next-action surface after selection — same resolve / readiness / prepare / navigate contracts.
- Restyle Compose (`/generate`) as a **continuation brief** of that stage (destination context chip/label, large trip prompt, days/stay), not a separate utility form card. Keep SSE generate, abort, clarification, and 409 gate behavior unchanged.
- Tighten the **shared brand system** (tokens, typography lockup, elevation, short motion) toward a cooler professional travel look; apply it across shell, Plan, Compose, Trips list/detail.
- Quiet residual eng chrome (guest chip styling, host-mismatch and progress copy as product language — no tool/phase/UUID residue in visitor-facing strings).
- Treat the **trip artifact** (`/trips/{id}`) as the branded payoff: same visual language as intake, map + timeline hierarchy preserved, list-first on narrow viewports.
- No new routes. No chat workspace shell. No backend, OpenAPI, or env-var changes.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `product-ui`: Plan and Compose become a professional stage journey; shared tokens/typography/motion define the enterprise travel look; trip surfaces inherit the same system.
- `session-shell`: Header brand is a stronger product signal; session chip and nav stay fetch-free and guest-unblocked but visually quieter.
- `destinations`: Home search + readiness presentation lives inside the plan stage (chip, clear, single CTA) without exposing readiness internals.
- `planner`: Compose and generate progress present as product journey language; PlanRequest and SSE contracts unchanged.
- `trips`: List and detail use the same professional visual system without inventing TripOut fields or changing map/list-first rules.

## Impact

- Frontend only (`guideagent-frontend`): `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/generate/page.tsx`, `components/layout/*`, `features/auth/session-header.tsx`, `features/destinations/*`, `features/planner/*`, `features/trips/*` (visual/layout). Optional light restyle touch on Explore for brand continuity — not a new Explore feature.
- Wire contracts stay: resolve, readiness, prepare, planner SSE, trips/geojson, cookie auth. No new endpoints, DTO fields, or `NEXT_PUBLIC_*` vars.
- Builds on `simplify-plan-intake` behavior; does not reopen coordinate controls or readiness metrics.
- Parent chat-first trip OS is out of scope (sibling product).
