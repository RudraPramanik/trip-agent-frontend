## Context

See `proposal.md` for why. `TripPage` loads the trip, then `TripDetail` and `TripMap`. The map paints `trip-points` and `trip-lines` from the FeatureCollection and does not invent coordinates. Day edits live in `day-edit-controls.tsx` and `add-stop-control.tsx` and call the existing trip routes. There is no selection store and no test script in `package.json`. Backend fields `stop_status`, `geometry_provenance`, `version`, and GeoJSON `geometry_provenance` exist only when `CANONICAL_TRIP_V2_ENABLED` is on. This change must keep working when those keys are absent.

## Goals / Non-Goals

**Goals:**

- One selection shared by the card and the point, keyed by server ids.
- Day highlight that dims other features without editing the GeoJSON object.
- Edit refresh and `If-Match` that follow the backend version rule.
- Pure helpers covered by `node --test`.

**Non-Goals:**

- A new map library, a new test runner dependency, or a client LineString.
- Enabling the backend flag.

## Decisions

### 1. Selection lives in the existing trip-page Zustand pattern, not in the query cache

A small store holds `{ placeId, tripPlaceId } | null` and a highlighted `dayNumber | null`. `TripDetail` and `TripMap` read it. The store is cleared when the route `trip_id` changes. Query data stays the server payload.

Alternative: stuff selection into the React Query cache. Rejected because selection is ephemeral UI, which `AGENTS.md` keeps in Zustand.

### 2. Highlight is a MapLibre filter, not a second source

`TripMap` keeps one GeoJSON source. Point and line layers get a paint property that reads `day` and `place_id`. The highlighted day uses the current stroke and fill. Other days use a lower opacity. No feature is deleted from the source. Click uses the existing point layer and `queryRenderedFeatures`, then matches `properties.place_id` and `properties.trip_place_id`.

Alternative: rebuild a filtered FeatureCollection per click. Rejected because it is easy to drop a line or invent a coordinate while copying.

### 3. Status split is a pure function used by the timeline

`splitTripPlaces` returns routed, suggested, and removed. Missing `stop_status` means routed, so today's payload is unchanged. The timeline maps routed places. A suggestion list renders suggested places and its add action calls the existing add-stop mutation with that `place_id`. Removed places are not rendered. Eat and Stay are untouched.

### 4. Caption is derived, not stored

`roadLineCaption(features)` returns the unavailable-road string when there is no LineString. It returns null when any LineString has `geometry_provenance === "osrm"` or has no provenance property. Any other provenance value does not count as a road. The map component only displays that string. It does not add a layer.

### 5. `If-Match` is sent from `lib/api/trips.ts` only when `version` is a number

The edit functions accept the loaded trip version. They set `If-Match` to the quoted integer. They do not add `expected_version` to the JSON body, so flag-off request bodies stay `{ place_ids }` and `{ place_id }`. On 409 `trip_version_conflict`, the mutation `onError` invalidates trip and geojson queries and toasts conflict copy. It does not write the requested order into local state. Success invalidates the same two queries, which is the round-trip.

Alternative: send `expected_version` in the body as well. Rejected because one channel is enough and a second field can disagree.

### 6. Tests stay on `node --test`

Helpers live in `features/trips/trip-selection.ts` with no React and no MapLibre import. `node --test` runs that module. No package is added. Browser verification during apply covers the click, the dim, one edit refetch, the Point-only caption, and a mocked or live 409.

## Risks / Trade-offs

- [Generated types lag the backend] → Run `npm run gen:types` only after the backend OpenAPI includes the optional fields. Until then, the helpers accept a narrow local type with optional `stop_status`, `version`, and `geometry_provenance`.
- [Map click hits the line layer first] → Bind the click handler to the point layer only.
- [Guest viewers] → Selection and highlight work for anyone who can see the trip. Edit controls stay owner-only as they are today.

## Migration Plan

1. Wait for the backend change to be the source of OpenAPI.
2. Regenerate types, ship the frontend. Rollback is reverting the frontend PR. Flag-off payloads keep the current layout because missing status means routed and a lineless map already paints points.
3. Update `docs/app/system.md` to name both module changes and the caption rule.

## Open Questions

None.
