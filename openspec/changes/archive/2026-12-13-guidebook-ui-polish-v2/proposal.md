## Why

Wandr already has a working product UI (plan stage, Explore, trip hero/media, map split), but the trip still reads like a capable app shell rather than a published guidebook. Competitors such as Layla win on editorial density and first-viewport atmosphere, not on new wire contracts. We need a second, FE-only polish pass that makes the durable trip feel designed, then lifts home and generate to match — without becoming a chat product or inventing APIs.

## What Changes

- **Trip detail (flagship):** present the itinerary as an editorial guidebook — day chapters with clearer hierarchy, quieter owner-edit chrome for guests/viewers, denser photo/prose rhythm using existing media slots, intentional motion between map selection and list, while keeping list-first map rules, honest empty states, and all claim/delete/edit contracts.
- **Home plan stage:** strengthen first-viewport atmosphere and type hierarchy (brand + headline + search composition) without changing resolve/readiness/prepare/Generate-link contracts or inventing destination imagery endpoints.
- **Generate compose:** calm the compose surface into a short “brief” ritual (prompt-forward layout, quieter secondary fields, progress/clarification as designed beats) while keeping every `PlanRequest` field, SSE abort, 409 gate, clarification-as-fresh-POST, and `itinerary_done` navigation.
- **Docs:** update `docs/feature_ui.md` / `docs/app/system.md` snapshots for the polish layer only.

### Non-goals

- Backend / OpenAPI / new env vars / new `lib/api` domains
- Nearby/radius API, Explore photo enrichment, add-to-trip from Explore
- Chat-as-product shell, bookings, reviews, likes, PDF/print export
- Design-system rewrite, dark-mode launch, new animation libraries
- Reopening parent `free-media-map-guidebook` or inventing media DTOs
- Weakening guest-unblocked Plan/Generate/trip detail, imagery honesty, or markdown-only narrative

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `trips`: trip detail presentation becomes an editorial guidebook object (day chapters, hierarchy, quieter non-owner chrome, selection/motion polish) without changing wire, media honesty, or list-first map requirements.
- `product-ui`: plan-stage first viewport and shared polish rules for Home / Generate / Trips surfaces; still trip-first, not chat; phone layouts and barrel mounts unchanged in contract.
- `planner`: compose and progress/clarification surfaces read as a calm brief ritual; all generate wire and abort contracts remain mandatory.

## Impact

- **Work type:** FE-only (`guideagent-frontend`); no `guideagent` PR.
- **Code (expected):** `features/trips/*` (detail, hero, day list chrome), `features/destinations/*` + `app/page.tsx` (stage atmosphere only), `features/planner/*` (compose/progress/clarification layout), possibly `app/globals.css` / layout tokens for motion — no new HTTP modules.
- **APIs / types / env:** none. Existing media reads stay quiet optional enhancements.
- **Docs:** `docs/feature_ui.md`, `docs/app/system.md` polish notes.
- **Unchanged:** Explore Nearby contracts, trips list identity honesty, auth cookie model, SSE client, map GeoJSON rules, day-edit mutation semantics.
