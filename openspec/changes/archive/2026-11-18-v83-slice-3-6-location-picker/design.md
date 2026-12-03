## Context

See proposal.md — Why. Home already selects a destination through `GET /api/v1/destinations/resolve` and writes `?destination=` for `/generate`. `compose-form.tsx` builds `PlanRequest` with `base_lat` and `base_lng` set to null. HTTP for JSON routes goes through `lib/api/client.ts`. Generate stays a raw `fetch` stream in the planner feature. There is no unit-test runner. CI runs `npm run build`.

The backend contract is `guideagent` change `v83-slice-3-4-3-6-location-planner` and the `docs/FE_guide.md` section that change writes. This PR starts after that OpenAPI exists.

## Goals / Non-Goals

**Goals:**

- One compose panel that is absent when location search is 404 and present when it returns a resolution.
- Generate body gains only the two optional fields, and never by copying them into the base.
- A dependency-free contract script in the existing CI job.

**Non-Goals:**

- See proposal.md — Non-goals. No MapLibre layer for the area. The trip page only adds two lines of text.

## Decisions

### 1. The panel lives in the planner feature

`lib/api/locations.ts` wraps the three POSTs with the shared client: credentials, `AbortSignal`, and the envelope parser. `features/planner/` owns the query hooks and the panel. `features/destinations/` does not import that module, and the panel does not import destinations HTTP. Home and explore stay on resolve.

Alternative: replace the home search with location search. Rejected. Resolve is what creates or selects the `destination_id` generate already requires. Location search does not upsert a destination.

### 2. 404 means the flag is off

The panel's first query is location search. HTTP 404 hides the panel and leaves `toPlanRequest` as it is today. Any other error uses the existing toast and a retry on the results area. HTTP 429 uses the same brief disable the destination search already uses (about 2 seconds). Queries debounce the same way as resolve (about 300 ms) and do not fire below 2 characters.

Selecting a candidate calls resolve with `provider` and `provider_id`. The preview calls search-area with the confirmed anchor and, when the control is editable, the radius. The generate body sends that confirmed anchor and radius. A city or neighborhood boundary leaves the radius control disabled and omits `radius_km`.

A map pin is a lat/lng the visitor types or confirms in the panel, sent with provider `user` and location type `map_pin`. It is not written to `base_lat` / `base_lng`. The route-start sentence uses the destination label already on the page when the base is null.

Alternative: a map click to drop the pin. Rejected for this PR. Compose does not mount a map, and adding one is a new interaction the contract does not require. The pin is a pair of numeric fields with the same range checks the API returns as `invalid_coordinates`.

### 3. Types come from OpenAPI

Run `npm run gen:types` against the backend branch's OpenAPI. Do not hand-edit `types/generated/api.d.ts`. The panel reads `location_type`, `canonical_name`, `provider`, `provider_id`, and the search-area fields from those types.

### 4. The contract script is plain Node

Fixtures live next to the script. The script reads them and exits non-zero when a required key is missing or a trip fixture that should omit the anchor contains the key. `package.json` gains a script that runs `node` on that file. The CI build job runs it before `npm run build`. No new devDependency.

The trip page reads the optional keys off the generated `TripOut`. Missing keys render nothing. Present keys render the anchor name and a route-start line. The map component is not passed the area.

## Risks / Trade-offs

- [Backend OpenAPI is not on main yet] → This PR targets the backend branch's spec. `gen:types` fails closed if the paths are absent. Do not merge the frontend before those paths exist.
- [A 404 on a typo looks like the flag is off] → The client treats only HTTP 404 as "panel hidden". Other statuses show an error, so a 500 does not silently drop the picker.
- [Visitors think a text preview is a map] → The copy says it is the search area the server will store, and the map on the trip page is still the route.

## Migration Plan

Ship after the backend migration and the flag-capable API are deployed. The panel stays hidden until `LOCATION_V2_ENABLED` is true, because the routes 404 while it is false. Rollback is reverting this PR. No frontend env var is added.

## Open Questions

None.
