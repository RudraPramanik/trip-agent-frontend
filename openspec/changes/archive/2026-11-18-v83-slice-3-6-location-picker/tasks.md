## 1. Confirm scope

- [x] 1.1 Re-read `AGENTS.md`, `docs/frontendGuide.md`, the backend `docs/FE_guide.md` section from change `v83-slice-3-4-3-6-location-planner`, and this change's proposal, design, and specs. Do not start until the backend OpenAPI includes the three location routes and the optional generate fields.
- [x] 1.2 Keep edits in `lib/api/locations.ts`, `features/planner/**`, the trip detail component that renders the loaded trip, `types/generated/api.d.ts` via the generator only, the contract script, `package.json` script, and `.github/workflows/ci.yml`. Do not edit home or explore search. Do not add an npm dependency.

## 2. Client and types

- [x] 2.1 Add `lib/api/locations.ts` for `POST /api/v1/locations/search`, `/resolve`, and `/search-area` through the shared client, with credentials and an `AbortSignal`. Treat HTTP 404 as "panel off". Map 429 to the existing rate-limit path.
- [x] 2.2 Run `npm run gen:types` against the backend OpenAPI. Do not hand-edit `types/generated/api.d.ts`.

## 3. Compose panel

- [x] 3.1 On `/generate`, after a destination id is present, query location search only when the trimmed query is at least 2 characters, debounced about 300 ms. Hide the panel on 404. Show type labels, a selected anchor, and a route-start sentence that uses the destination center when the base is empty.
- [x] 3.2 Confirm a pick with resolve using `provider` and `provider_id`. Preview with search-area. Enable the radius control only for strategy `radius` or a map pin. Do not copy the anchor into `base_lat` or `base_lng`.
- [x] 3.3 Submit generate with `discovery_anchor` and `radius_km` only when a selection exists and search did not 404. Omit `radius_km` when the strategy is a boundary.

## 4. Trip page

- [x] 4.1 When the trip payload includes `discovery_anchor` and `search_area`, show the anchor name and a separate route-start line. When the keys are absent, render the page as it does today. Do not draw the area on the map.

## 5. Contract script and CI

- [x] 5.1 Add fixture JSON for search, confirmed resolve, search area, a trip with the two keys, and a trip without them. Add a Node script that exits non-zero when a required field is missing, and a `package.json` script that runs it with `node`.
- [x] 5.2 Run that script in `.github/workflows/ci.yml` before `npm run build`.

## 6. Proof

- [x] 6.1 Run the contract script and `npm run build`. Both exit 0.
- [x] 6.2 In the browser, with the flag off, confirm `/generate` has no location panel and the generate body matches today's fields. With the flag on, pick a landmark, confirm the type label, the radius rule, the preview text, that `base_lat` stays null, and that the trip page shows the anchor apart from the route start. Confirm home still calls destination resolve.
