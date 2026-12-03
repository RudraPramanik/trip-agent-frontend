## MODIFIED Requirements

### Requirement: Trip detail loads from API without a login wall

The system MUST provide trip detail at `/trips/{id}`. Guests who own the session MUST be able to view (Optional + ownership). The route MUST NOT be wrapped in required-auth. Durable day/stop data MUST come from `GET /api/v1/trips/{trip_id}` as an API envelope whose `data` matches generated `TripOut`. The system MUST NOT treat the planner SSE itinerary blob as the long-term trip model. The trip page module MUST NOT call the JSON gateway, `fetch`, Query hooks, or MapLibre init directly — it MUST mount trip UI only.

When `TripPlaceOut` objects include `stop_status`, the day timeline and the map MUST treat only `confirmed` and `user_added` as routed stops, ordered by `order_in_day`. `suggested` rows MUST render in a separate list on the trip and MUST NOT render as route markers. `removed` rows MUST NOT render on the timeline or the map. Choosing a suggested row MUST add it only through the existing day add-stop control. When `stop_status` is absent, every place in `places` MUST remain a routed stop, grouped by `day_number` and ordered by `order_in_day`.

#### Scenario: Owned trip opens with days and stops

- **WHEN** a visitor opens `/trips/{id}` for a trip they may access and the API returns `TripOut` with places and no `stop_status`
- **THEN** days and stops are shown grouped by `day_number` and ordered by `order_in_day`, and the network shows `GET /api/v1/trips/{id}` with credentials

#### Scenario: Trip page is not login-gated

- **WHEN** a guest opens `/trips/{id}` while unauthenticated
- **THEN** the page loads without a login wall (success, forbidden, or not-found as the API decides)

#### Scenario: Trip page does not fetch directly

- **WHEN** `/trips/{id}` renders trip UI
- **THEN** the page module does not call the JSON gateway, `fetch`, Query hooks, or MapLibre init directly

#### Scenario: Suggestions stay off the route
- **WHEN** trip GET returns places whose `stop_status` values include `suggested` and `confirmed`
- **THEN** the day timeline and map markers show the confirmed places only, and the suggested place appears in the suggestion list

## ADDED Requirements

### Requirement: Marker and card share one selection
The trip page MUST keep a selection of at most one stop, identified by `place_id` and `trip_place_id` from the server payload. Activating a routed stop card MUST highlight the GeoJSON point with that `place_id`. Activating that point MUST highlight the card and scroll it into view. Selection MUST NOT invent a coordinate. Clearing the selection MUST leave the day list and the map features in place.

#### Scenario: Card selects the marker
- **WHEN** the visitor activates a routed stop card
- **THEN** the map highlights the point whose `place_id` equals that card and no new GeoJSON is synthesized

#### Scenario: Marker selects the card
- **WHEN** the visitor activates a point feature
- **THEN** the stop card with the same `place_id` and `trip_place_id` is highlighted and scrolled into view

### Requirement: Day highlight dims other days
The visitor MUST be able to highlight one day. While a day is highlighted, that day's points and its LineString MUST use the active style and every other day's points and lines MUST use a dimmed style. Highlight MUST NOT remove features from the source and MUST NOT create a LineString.

#### Scenario: Highlight keeps every feature
- **WHEN** the visitor highlights day 1 on a trip whose GeoJSON also has day 2
- **THEN** day 1 is emphasized, day 2 is dimmed, and both days' features are still in the map source

### Requirement: Edits refresh the list and the map together
A successful reorder, remove, add, or reoptimize MUST invalidate the trip detail query and the geojson query for that id, and the next render MUST use those refetched payloads. The client MUST NOT patch marker coordinates from the mutation body alone. When the loaded trip includes `version`, those edit calls MUST send `If-Match` with that version. When `version` is absent, the calls MUST omit `If-Match`. A response 409 with code `trip_version_conflict` MUST refetch the trip and geojson and MUST NOT apply the rejected body. The UI MUST show conflict copy that is distinct from a 422 validation toast.

#### Scenario: Successful reorder refreshes both surfaces
- **WHEN** an owner reorder returns 200
- **THEN** the day list order and the map features both come from a refetch of the trip and its geojson

#### Scenario: Versioned edit sends If-Match
- **WHEN** the loaded trip includes `version` and the owner reoptimizes
- **THEN** the request includes `If-Match` for that version

#### Scenario: Conflict refetches and does not keep the stale order
- **WHEN** an edit returns 409 `trip_version_conflict`
- **THEN** conflict copy is shown, the trip and geojson are refetched, and the rejected order is not what the list shows

### Requirement: Missing road geometry stays points with an honest caption
When GeoJSON has points and no LineString, the map MUST render points only and MUST show caption copy that the road line is unavailable. A LineString whose `geometry_provenance` is `osrm` MUST render as the road route and MUST NOT show that unavailable caption. The client MUST ignore any other provenance value as a reason to draw a line. The client MUST NOT synthesize a LineString from point coordinates for `haversine_estimate`, `none`, or a missing property.

#### Scenario: Point-only collection shows the caption
- **WHEN** geojson returns Point features and no LineString
- **THEN** markers are shown, no route is drawn, and the caption says the road line is unavailable

#### Scenario: OSRM line has no unavailable caption
- **WHEN** geojson includes a LineString with `geometry_provenance` equal to `osrm`
- **THEN** that line is painted and the unavailable-road caption is not shown

### Requirement: Selection helpers are tested without a new package
Pure helpers for matching a feature to a stop, splitting routed and suggested places, choosing the day highlight filter, and choosing the road caption MUST be covered by `node --test`. The suite MUST NOT require a new dependency in `package.json`. A helper MUST treat a missing `stop_status` as routed. A helper MUST treat missing provenance plus a LineString as a road line, so flag-off GeoJSON still paints.

#### Scenario: Missing status stays routed
- **WHEN** the split helper receives places with no `stop_status`
- **THEN** every place is routed and the suggestion list is empty

#### Scenario: Flag-off line is still a road
- **WHEN** the caption helper receives a LineString that has no `geometry_provenance`
- **THEN** it does not ask for the unavailable-road caption
