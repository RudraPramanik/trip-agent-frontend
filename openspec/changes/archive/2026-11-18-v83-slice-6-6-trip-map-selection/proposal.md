## Why

Blueprint v8.3 row **6.6** is the frontend half of Slice 6. The trip page already draws GeoJSON points and lines and already calls the four day-edit routes, but a marker, a stop card, and a day line do not share a selection, a haversine day looks the same as a missing road, and a 409 from a stale edit has no client. The backend sibling `v83-slice-6-canonical-trip-map-guide` adds those fields only when `CANONICAL_TRIP_V2_ENABLED` is on. This change consumes them without inventing coordinates or a new API.

## What Changes

- Marker and stop card select each other by `place_id` and `trip_place_id` from the server. Selecting a card highlights that point. Selecting a point scrolls the card into view.
- Selecting a day emphasizes that day's points and LineString and dims the other days. It does not drop features or draw a new line.
- After reorder, remove, add, or reoptimize, the day list and the map both refresh from `GET /trips/{id}` and `GET /trips/{id}/geojson`.
- When the trip payload includes `stop_status`, only `confirmed` and `user_added` are routed stops on the timeline and on the map. `suggested` rows render in a separate list and enter the route only through the existing add-stop control. `removed` rows stay off the map. Payloads that omit `stop_status` keep today's "every place is a stop" behavior.
- When a LineString property `geometry_provenance` is `osrm`, the line is the road route. When the collection has points and no LineString, the map stays Point-only and the caption says the road line is unavailable. The client never treats `haversine_estimate` or `none` as a road, and never synthesizes a LineString.
- Edit requests send `If-Match` from the trip `ETag` or `version` when the payload includes `version`. HTTP 409 `trip_version_conflict` refetches the trip and does not apply the stale body. A payload without `version` sends no `If-Match`.
- No **BREAKING** change for flag-off payloads. No new npm dependency. Tests use `node --test` on pure helpers. There is no Vitest or Playwright script in `package.json` today.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `trips`: marker↔card selection, day highlight, edit round-trip, suggestion versus routed display, degraded geometry caption, and version-conflict refresh.

## Impact

- **Work surface:** `guideagent-frontend` only. Depends on the backend change shipping OpenAPI first. Parent vault notes live in `v83-slice-6-canonical-trip-boundary`.
- **Code:** `features/trips/trip-map.tsx`, `features/trips/trip-detail.tsx`, `features/trips/trip-page.tsx`, `features/trips/day-edit-controls.tsx`, `features/trips/add-stop-control.tsx`, `lib/api/trips.ts`, `types/trip-geojson.ts`, `npm run gen:types` after the backend OpenAPI change, `docs/app/system.md`. Generated `types/generated/api.d.ts` is regenerated, not hand-edited.
- **Tests:** `node --test` on pure selection, status, and provenance helpers. Browser check of marker click, day highlight, one edit, Point-only map, and a 409 refetch during apply.
- **No new package, no new endpoint, no client-built GeoJSON.**

## Non-goals

- No lodging, photos, or Stay-block change (Slice 9).
- No crow-flies overlay and no second map SDK.
- No enablement of `CANONICAL_TRIP_V2_ENABLED`. The UI must look like today when `version` and `stop_status` are absent.
- No login-wall change, no narrative API, and no Eat-catalog change.
