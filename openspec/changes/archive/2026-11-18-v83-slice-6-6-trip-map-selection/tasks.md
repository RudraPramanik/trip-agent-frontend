## 1. Pure helpers

- [x] 1.1 Add `features/trips/trip-selection.ts` with split of routed versus suggested versus removed (missing `stop_status` counts as routed), feature-to-stop match on `place_id` and `trip_place_id`, day highlight description, and road caption (`osrm` or a LineString with no provenance is a road; `haversine_estimate`, `none`, and a missing line are not).
- [x] 1.2 Cover those helpers with `node --test`. Do not add a package.

## 2. Selection and map

- [x] 2.1 Add a trip-scoped Zustand selection for one stop and one highlighted day. Clear it when `trip_id` changes.
- [x] 2.2 Wire stop cards and the map point layer to that selection. A card highlights the matching point. A point scrolls the matching card into view. Do not rebuild GeoJSON on click.
- [x] 2.3 Dim non-highlighted days with layer paint. Leave every feature in the source. Do not draw a line the server did not send.
- [x] 2.4 Show the unavailable-road caption only when the helper says so.

## 3. Edits and status

- [x] 3.1 Render the day timeline from routed places only when `stop_status` is present. Render `suggested` in a separate list whose add action uses the existing add-stop control. Do not render `removed`.
- [x] 3.2 Send `If-Match` from `lib/api/trips.ts` only when the loaded trip has a numeric `version`. Do not add `expected_version` to the JSON body.
- [x] 3.3 On edit success, invalidate trip detail and geojson. On 409 `trip_version_conflict`, invalidate both and show conflict copy that is not the 422 toast. Do not keep the rejected order in local state.

## 4. Types, docs, and check

- [x] 4.1 After the backend OpenAPI includes the optional fields, run `npm run gen:types`. Do not hand-edit `types/generated/api.d.ts`.
- [x] 4.2 Update `docs/app/system.md` to name `v83-slice-6-canonical-trip-map-guide` and this change, and to state that a missing line is not a client LineString.
- [x] 4.3 In the browser, exercise marker↔card selection, day highlight, one edit refetch, a Point-only map with the caption, and a 409 refetch. Confirm a payload without `stop_status` or `version` still lists every place and sends no `If-Match`.
