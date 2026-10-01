## Context

See proposal.md — Why. Process intake from `simplify-plan-intake` is already in the FE (chip + clear, quiet get-places gate, no UUID/lat-lng controls). Shared product tokens and Explore already exist from `modern-product-ui-and-explore-nearby`. This change is a second skin pass: stage composition + professional brand, FE-only, same routes and OpenAPI contracts. Allowed edit root: `guideagent-frontend` only.

## Goals / Non-Goals

**Goals:**

- Make `/` → `/generate` → `/trips/{id}` read as one professional travel product journey
- Full-bleed plan stage on home; compose as continuation brief; trip detail as branded payoff
- Cooler, restrained professional travel tokens (avoid hobby stacked-card look and common AI travel cream clichés)
- Keep all wire contracts, guest path, modular barrels, and list-first map rules

**Non-Goals:**

- Chat-first trip OS / new product shell
- Backend, OpenAPI, nearby photos, or new env vars
- Corporate B2B ops console density (tables, dense filters)
- Reopening readiness metrics or `base_lat` / `base_lng` visitor controls
- Changing Explore feed product behavior beyond light brand continuity

## Decisions

### 1. Professional travel product, not B2B console

**Choice:** Premium/professional consumer travel look (calm stage, brand-forward, one CTA).  
**Alternatives:** Corporate travel console chrome — rejected; wrong mental model for Plan → Generate → Trip.  
**Rationale:** Matches explore verdict and existing trip-first IA.

### 2. Stage redesign over polish-in-place

**Choice:** Home becomes a full-bleed atmospheric stage with floating search + single next action; `/generate` is a brief continuation of that stage.  
**Alternatives:** Token-only restyle of existing max-w-xl cards — rejected as insufficient for “enterprise vs hobby.”  
**Rationale:** Composition is the main remaining hobby signal.

### 3. Honest atmosphere without venue photos

**Choice:** Stage visuals use CSS gradients / abstract place planes / optional decorative map-like texture; category art where already used. No fake OSM venue photos (`PlaceOut` has no image URL).  
**Alternatives:** Stock photo pretending to be the selected city — rejected as dishonest.  
**Rationale:** Preserves imagery honesty from product-ui constraints.

### 4. Cooler professional token fork

**Choice:** Shift tokens toward cooler ink / deeper teal / less warm amber paper while keeping light-first. Keep Geist body + existing display heading pair (at most two families).  
**Alternatives:** Keep current warm paper + terracotta accents — acceptable fallback if cooler fork fights map contrast; decide in apply with visual check.  
**Rationale:** Differentiates from prior pass and common AI “cream travel” skins.

### 5. Progress language, not event dump

**Choice:** Keep existing SSE event matching for the stepper; rewrite visitor-facing labels to journey copy (“Understanding preferences”, “Building days”, …). Do not change stream parsing.  
**Alternatives:** Hide progress entirely — rejected; visitors need generate feedback.  
**Rationale:** Spec requires product language without breaking cache-hit / omit-tool behavior.

### 6. Keep `/generate` as a route

**Choice:** Visual continuation only; do not merge compose into home as a single page.  
**Alternatives:** Modal/sheet on home for compose — deferred; higher risk to SSE lifecycle and deep links (`/generate?destination=`).  
**Rationale:** Preserves current navigation and abort-on-unmount contracts with lower apply risk.

### 7. Module touch map

| Area | Approach |
|------|----------|
| Tokens / fonts | `app/globals.css`, `app/layout.tsx` |
| Shell brand | `features/auth/session-header.tsx`, layout chrome |
| Plan stage | `app/page.tsx` + `features/destinations/*` presentation |
| Compose brief | `app/generate/page.tsx` + `features/planner/compose-form.tsx`, `progress-panel.tsx` |
| Trip payoff | `features/trips/*` list/detail visual only |
| Explore | Optional light token inheritance; no feed behavior change |

HTTP stays in `lib/api/*`; pages mount barrels only.

## Risks / Trade-offs

- [Full-bleed stage hurts mobile density] → Require 375px smoke; search + CTA always above fold or one short scroll
- [Cooler tokens clash with map/amber warnings] → Keep amber only for sparse/error; verify map contrast unchanged
- [Over-carding the stage recreates hobby look] → Prefer plane + floating control; cards only for interaction containers
- [Progress copy drifts from real SSE phases] → Map labels to existing event keys; never invent new events
- [Brand pass accidentally changes contracts] → Preserve matrix from `docs/feature_ui.md` §8 / simplify-plan-intake; no new Query keys or endpoints

## Migration Plan

1. Land tokens + shell brand first (no behavior change)
2. Restyle home stage + readiness presentation (prove resolve/prepare/generate navigation)
3. Restyle compose brief + progress language (prove SSE abort/clarification/409)
4. Restyle trips list/detail (prove 403/map/list-first)
5. Optional Explore continuity pass
6. Rollback = revert FE commit; no API migration

## Open Questions

- Exact cooler palette values (oklch) — finalize during apply visual check
- Whether compose uses a subtle stage background shared with home or a quieter solid brief — either is fine if brand tokens match
