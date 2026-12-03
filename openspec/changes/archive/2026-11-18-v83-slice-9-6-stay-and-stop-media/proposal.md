## Why

The trip page still says "Stays are unavailable" and paints every stop with a category gradient. Backend Slice 9 will expose suggested stays and credited photos on separate reads. Row 9.6 is the frontend that shows those facts, and that keeps the gradient when a stop has no photo.

## What Changes

- Render stay suggestions from `GET /api/v1/trips/{id}/stays` in the existing Stay block: name, distance, unknown price, unknown availability, and no booking link.
- Offer "Use as trip base" only for a returned suggestion. That calls `POST /api/v1/trips/{id}/stays/{place_id}/base` and then refetches the trip and GeoJSON.
- When the suggestion list is empty, or the stays read fails, keep the current copy "Stays are unavailable."
- For routed stops, read `GET /api/v1/trips/{id}/media`. Show the first credited item as an image plus a visible attribution line. An empty list, a missing credit, or a failed image keeps the existing non-photo gradient.
- Regenerate `types/generated/api.d.ts` from the backend OpenAPI. Do not hand-write the new DTOs.
- Leave guide-agent `suggested` rows on their existing list. Do not draw a stay as a route marker.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `trips`: The trip page Stay block and routed-stop imagery follow the Slice 9 reads, with the current empty and gradient states kept.

## Impact

- **Code:** `features/trips/**`, `lib/api/trips.ts` (or a trips-owned media helper in that module), `types/generated/api.d.ts` via `npm run gen:types`.
- **Depends on:** guideagent change `v83-slice-9-guidebook-enrich` shipping the OpenAPI paths first. This change does not invent fields.
- **Unchanged:** compose `PlanRequest`, explore feed, map style, GeoJSON painting rules, `stop_status` split, narrative markdown.
- **Tests:** `node --test` for the stay-empty and photo-or-gradient helpers. No new `package.json` dependency.
- **Non-goals:** map satellite or outdoor toggle, destination hero stock, explore-card photos, PDF export, booking links, changing `PlaceOut`.

## Non-goals

Row 9.6 only. Backend ingest, flags, and HTTP handlers stay in the guideagent change.
