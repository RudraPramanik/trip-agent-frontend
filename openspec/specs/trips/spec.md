# trips Specification

## Purpose

Lets visitors open a durable trip detail page from `GET /trips/{id}` with days/stops, safe Option A narrative overlay, distinct forbidden panels by viewer context, and an optional MapLibre map fed only by server GeoJSON — never invented coordinates.

## Requirements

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

### Requirement: Empty places and missing narrative stay honest

When `TripOut.places` is empty, the system MUST show empty UI and MUST NOT invent stops. Preferences summary MUST use only keys present on `TripOut.preferences` and MUST NOT invent a preference schema. When session narrative cache for the `trip_id` is missing (including after hard reload), the system MUST omit title/prose and MUST still show days/stops from `TripOut`. The system MUST NOT invent narrative text and MUST NOT invent a narrative API. The system MUST NOT read narrative fields from `TripOut` that OpenAPI does not define.

#### Scenario: Empty places

- **WHEN** trip GET succeeds with an empty `places` array
- **THEN** the detail shows empty stop UI and does not invent stops

#### Scenario: Hard reload drops Option A prose

- **WHEN** the visitor hard-reloads a trip whose Option A cache is gone
- **THEN** days/stops from `TripOut` still show and no fake narrative prose is invented

### Requirement: Cached narrative renders as plain markdown only

When Option A cache has title or narrative for the trip, the system MUST render that LLM-authored text as markdown only (GFM allowed). The system MUST NOT enable raw HTML in the markdown pipeline and MUST NOT use `dangerouslySetInnerHTML` for narrative content.

#### Scenario: Cached narrative is markdown-safe

- **WHEN** Option A cache has day title or narrative for the open `trip_id`
- **THEN** the prose is shown as markdown/GFM without raw HTML injection

### Requirement: Forbidden and not-found are distinct panels

HTTP 404 or API code `not_found` MUST show a dedicated not-found panel and MUST NOT render fake days. HTTP 403 with forbidden semantics MUST show one of two panels by **viewer context**, not by inventing a backend session-mismatch error code: when the viewer is a guest, copy MUST indicate the trip belongs to a different session and MUST NOT offer a login CTA; when the viewer is authenticated, copy MUST be ownership-oriented and MUST NOT reuse the guest session-mismatch sentence. Network or 5xx trip GET failures MUST show a typed error path with retry, not an infinite spinner.

#### Scenario: Not found

- **WHEN** trip GET returns 404 or `not_found`
- **THEN** a dedicated not-found panel is shown and no fake days are rendered

#### Scenario: Guest session mismatch

- **WHEN** trip GET returns 403 and the viewer is a guest
- **THEN** session-mismatch copy is shown and no login CTA is offered

#### Scenario: Authenticated ownership forbidden

- **WHEN** trip GET returns 403 and the viewer is authenticated
- **THEN** ownership copy is shown and it is not the guest session-mismatch sentence

#### Scenario: Trip GET network or 5xx

- **WHEN** trip GET fails with a network error or 5xx
- **THEN** a typed error path with retry is shown and the UI does not hang on a spinner

### Requirement: GeoJSON map is list-first and never invents coordinates

After trip GET succeeds, the system MAY request `GET /api/v1/trips/{trip_id}/geojson` as a raw FeatureCollection (not forced through the success envelope). The geojson request MUST NOT run when trip GET failed with 403 or 404. Point features MUST become markers. LineString features MUST become day routes when present. When LineStrings are missing, the system MUST render points only. The system MUST NOT invent `[lng, lat]` and MUST NOT synthesize a FeatureCollection from place lat/lng on the client. Empty or unusable GeoJSON MUST leave no overlay while the day list remains. Tile or style failure MUST collapse or hide the map while the day list remains. Missing map style URL in production MUST collapse the map and MUST NOT silently use an OSM basemap. In development, a documented OSM-compatible fallback MAY be used when the style URL is unset, with helper text that production needs a real style provider. GeoJSON network, 404, or 5xx MUST toast, collapse the map, and keep the day list visible.

#### Scenario: Markers from GeoJSON points

- **WHEN** trip GET succeeded and geojson returns Point features
- **THEN** markers are shown from those features and no client-invented coordinates are used

#### Scenario: Points only without lines

- **WHEN** geojson has Point features and no LineStrings
- **THEN** markers are shown and no routes are invented

#### Scenario: Style or tile failure keeps the list

- **WHEN** the map style URL is unset, broken, or tiles fail
- **THEN** the map collapses or hides and the day list from trip detail remains usable

#### Scenario: No map on forbidden trip

- **WHEN** trip GET returns 403 or 404
- **THEN** geojson is not requested and no map is painted

#### Scenario: GeoJSON failure keeps the list

- **WHEN** geojson returns 404, 5xx, or a network error after a successful trip GET
- **THEN** an error toast is shown, the map is collapsed, and the day list remains

### Requirement: Route lines stay server-sourced when the API emits LineStrings
The trip map MUST continue to render `LineString` features from `GET /api/v1/trips/{trip_id}/geojson` as day routes and MUST NOT invent `[lng, lat]` or synthesize LineStrings from stop Point coordinates when polylines are missing. Frontend docs (`docs/app/system.md` at minimum) MUST name the sibling backend OpenSpec change `hybrid-routing-trip-polylines` as the source of road geometry and MUST note that existing trips may remain Point-only until regenerate or owner day reoptimize after that backend ships.

#### Scenario: LineStrings from GeoJSON are painted
- **WHEN** trip GET succeeded and geojson includes one or more LineString features
- **THEN** the map shows a visible route line overlay in addition to Point markers

#### Scenario: Missing lines still never invent routes
- **WHEN** geojson has Point features and no LineStrings
- **THEN** the system renders points only and does not draw client-invented crow-flies between stops

#### Scenario: Docs point at sibling BE change
- **WHEN** an agent reads FE trip/map system docs after this change
- **THEN** those docs reference `hybrid-routing-trip-polylines` (guideagent) and do not instruct inventing GeoJSON on the client

### Requirement: Trip route lines are visually distinct on the basemap
When GeoJSON includes LineString features, the trip map MUST render day routes with enough contrast to remain readable on a street-style basemap (e.g. MapTiler streets). The system MUST use a route stroke that does not rely on thin blue-on-blue alone. The system SHOULD draw a lighter casing (halo) under the route line and a thicker primary stroke so the itinerary path is distinguishable from basemap roads. Point stop markers MUST remain visible above the route. Missing LineStrings MUST still render Points only; the system MUST NOT invent coordinates or synthesize LineStrings.

#### Scenario: LineStrings readable on street basemap
- **WHEN** trip GeoJSON includes LineString features and a street-style map style is in use
- **THEN** the map shows a route overlay that is visually distinct from ordinary basemap road coloring (wider and/or contrasting stroke, with casing when implemented)

#### Scenario: Points stay on top
- **WHEN** both Point and LineString features are present
- **THEN** stop markers remain visible above the route lines

#### Scenario: No LineStrings still points-only
- **WHEN** GeoJSON has Point features and no LineStrings
- **THEN** the map shows markers only and does not invent crow-flies between stops

### Requirement: Trip map supports street and satellite basemap modes
When a satellite (or hybrid) style URL is configured via public env, the trip map MUST offer a control to switch between the default street basemap and that satellite/hybrid basemap. v1 MUST use MapTiler-style JSON URLs (or an equivalent vector/raster style host)—NOT the Google Maps JavaScript API. When the satellite style URL is unset, the system MUST NOT show the toggle and MUST continue using the street style (or existing production collapse / development fallback rules).

#### Scenario: Toggle visible when satellite env is set
- **WHEN** `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` is set and the trip map is shown
- **THEN** the user can switch between street and satellite (or hybrid) basemap modes

#### Scenario: Toggle hidden when satellite env is unset
- **WHEN** `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` is unset
- **THEN** the map uses street mode only and does not render a basemap toggle that would error at runtime

#### Scenario: No Google Maps JS
- **WHEN** the trip map loads or switches basemap
- **THEN** it does not load or depend on the Google Maps JavaScript API

### Requirement: Basemap switch preserves server-sourced trip overlay
Changing basemap MUST re-attach the existing trip GeoJSON source and route/stop layers after the new style loads. Point and LineString coordinates MUST remain those from `GET /api/v1/trips/{trip_id}/geojson`. The system MUST NOT invent coordinates or synthesize LineStrings when re-layering. Selection highlight paint (selected stop / highlighted day) MUST still apply after a successful style switch when those layers exist.

#### Scenario: User toggles satellite on trip page
- **WHEN** the user selects the satellite/hybrid basemap on `/trips/{id}` while GeoJSON overlays are present
- **THEN** road polylines and stop points remain visible from the same server GeoJSON without inventing coordinates

#### Scenario: User toggles back to street
- **WHEN** the user switches from satellite/hybrid back to street
- **THEN** the trip overlay is re-attached and remains visible under the same GeoJSON rules

#### Scenario: Style load fails on switch
- **WHEN** the newly selected basemap style URL fails to load
- **THEN** the map collapses or reverts per list-first behavior and the day itinerary remains usable

### Requirement: Authenticated trip list without fake guest data

The system MUST provide a trip list at `/trips` for authenticated viewers. List data MUST come from `GET /api/v1/trips` as a bare paginated response whose items match generated `TripOut` (not forced through the success envelope). The list page module MUST NOT call the JSON gateway, `fetch`, or Query hooks directly — it MUST mount trip list UI only. The list query MUST NOT run for anonymous viewers. HTTP 401 or `unauthorized` MUST show a login CTA and MUST NOT spin forever or invent a guest list. When `items` is empty, the system MUST show empty UI and MUST NOT invent trips. Guest trip detail at `/trips/{id}` MUST remain Optional + ownership and MUST NOT gain a required-auth wrapper because of the list route.

#### Scenario: Authenticated list loads

- **WHEN** an authenticated viewer opens `/trips` and the API returns a paginated `items` array
- **THEN** the list shows those trips (or empty UI when `items` is empty) and the network shows `GET /api/v1/trips` with credentials

#### Scenario: Guest or unauthorized list

- **WHEN** a guest opens `/trips`, or the list returns 401 / `unauthorized`
- **THEN** a login CTA is shown, no anonymous list is invented, and the UI does not hang on a spinner

#### Scenario: List page does not fetch directly

- **WHEN** `/trips` renders the trip list UI
- **THEN** the page module does not call the JSON gateway, `fetch`, or Query hooks directly

#### Scenario: Detail stays optional

- **WHEN** a guest opens `/trips/{id}` after the list route exists
- **THEN** trip detail still loads without a required-auth wrapper (success, forbidden, or not-found as the API decides)

### Requirement: Claim trip with distinct failure copy

The system MUST allow an authenticated viewer to claim an unclaimed trip they may claim via `POST /api/v1/trips/{trip_id}/claim` as an API envelope whose `data` matches generated `TripOut`. The primary claim control MUST live on trip detail. Guests MUST NOT successfully claim — the control MUST be disabled or hidden, and a 401 MUST surface a login CTA rather than a success toast. On successful claim, list and trip detail caches for that trip (and geojson when present) MUST be invalidated. Claim failure copy MUST be distinct by case: not authenticated (login CTA); session mismatch (different-session copy with **no** login-as-fix); already claimed or ownership conflict (clear cannot-claim / already-claimed copy). The system MUST NOT collapse all claim failures into one generic “couldn’t claim” message. Claim mutations MUST NOT auto-retry. The system MUST NOT invent backend error codes that OpenAPI does not define.

#### Scenario: Claim succeeds when eligible

- **WHEN** an authenticated viewer with a matching session claims an unclaimed trip and the API returns success
- **THEN** the trip reflects the claimed state and list/detail caches for that trip are refreshed

#### Scenario: Claim while guest

- **WHEN** a guest views trip detail or a claim is attempted without login
- **THEN** claim is not presented as success and a login path is used (disabled/hidden control and/or 401 login CTA)

#### Scenario: Claim session mismatch

- **WHEN** claim returns 403 with guest or session-mismatch context
- **THEN** different-session copy is shown and login is not offered as the fix

#### Scenario: Claim already claimed or ownership conflict

- **WHEN** claim returns 403 or 409 indicating the trip is already claimed or cannot be claimed
- **THEN** already-claimed / cannot-claim copy is shown and it is not the session-mismatch sentence

### Requirement: Delete trip with confirm and cache drop

The system MUST allow an authenticated owner to delete a trip via `DELETE /api/v1/trips/{trip_id}` expecting HTTP 204 with an empty body (not parsed as success-envelope JSON). Destructive delete MUST require confirmation. Guests MUST NOT call delete expecting success — the control MUST be disabled or hidden with a login gate if needed. On HTTP 204, the system MUST remove or invalidate the list cache entry for that trip, drop trip detail and geojson caches for that id, and navigate away from `/trips/{id}` when that detail is open. HTTP 403 MUST show ownership/forbidden copy without pretending the trip was deleted. HTTP 404 or `not_found` MUST show already-gone / not-found copy and refresh the list. Delete mutations MUST NOT auto-retry. List and detail page modules MUST NOT call delete mutations directly — they MUST mount feature UI only.

#### Scenario: Delete succeeds

- **WHEN** an authenticated owner confirms delete and the API returns 204
- **THEN** the trip is gone from the list cache, detail/geojson caches for that id are dropped, and if the viewer was on that detail route they are navigated away

#### Scenario: Guest cannot delete

- **WHEN** a guest views list or detail delete controls
- **THEN** delete is disabled or hidden and no anonymous DELETE expecting success is issued

#### Scenario: Delete forbidden

- **WHEN** delete returns 403
- **THEN** ownership/forbidden copy is shown and the UI does not treat the trip as deleted

#### Scenario: Delete not found

- **WHEN** delete returns 404 or `not_found`
- **THEN** already-gone / not-found copy is shown and the list is refreshed

### Requirement: Trip detail uses a product itinerary layout without weakening list-first map rules

Trip detail MUST present days and stops as a product itinerary (timeline or equivalent), not only a stacked developer dump. On a wide viewport the map MAY sit beside the itinerary; on a narrow viewport the day list MUST remain the primary surface and the map MUST be secondary (collapsed, tab, or sheet). Map, GeoJSON, 403, 404, empty-places, markdown-only narrative, claim, delete, and owner day-edit contracts already specified for this capability MUST still hold: missing LineStrings MUST NOT invent routes; tile or style failure MUST keep the day list usable; guest session-mismatch 403 MUST remain distinct from authenticated ownership 403 and MUST NOT gain a login CTA; narrative MUST stay `react-markdown` + GFM without raw HTML. The trip page module MUST still mount feature UI only.

#### Scenario: Wide viewport can split map and itinerary

- **WHEN** a visitor opens an accessible trip on a wide viewport and geojson has features and the map is shown
- **THEN** the itinerary (days/stops) remains visible beside or with the map and stops still come from `TripOut.places`

#### Scenario: Narrow viewport keeps the day list primary

- **WHEN** a visitor opens an accessible trip on a narrow viewport
- **THEN** the day list is reachable without depending on the map remaining expanded

#### Scenario: Map failure still leaves the itinerary

- **WHEN** the map style URL is unset, broken, or tiles fail after a successful trip GET
- **THEN** the map collapses or hides and the product itinerary remains usable

#### Scenario: Forbidden copy stays distinct under the new layout

- **WHEN** trip GET returns 403 and the viewer is a guest
- **THEN** session-mismatch copy is shown in the product empty/error layout and no login CTA is offered

### Requirement: Trip detail shows an Eat catalog under the itinerary

On an accessible trip detail page, under the day timeline, the system MUST show an Eat section drawn from `GET /api/v1/places` for that trip’s `destination_id`. The section MUST list only places whose `category` is `restaurant` or `cafe`. It MUST NOT list other categories in that section. It MUST NOT invent places, prices, or reservation state. The day timeline MUST remain above Eat and MUST still come from `TripOut`. Eat MUST be read-only: choosing a row MUST NOT add a stop. Guests who can view the trip MUST be able to see Eat without a login wall. The trip page module MUST still mount feature UI only.

The catalog request MUST use only the existing query parameters `destination_id`, `page`, and `size`, and `size` MUST be at most 100. While a successful page reports another page, the system MUST request the next page. If it stops while another page still exists, Eat MUST NOT present the filtered rows as the complete food catalog. When the fetched pages contain no `restaurant` or `cafe` place, Eat MUST show an empty state. Catalog 404, load failure, and retry MUST stay visible on Eat and MUST NOT be replaced with invented rows.

#### Scenario: Eat lists only food places

- **WHEN** a visitor opens an accessible trip and the places catalog for its destination includes restaurants, cafes, and other categories
- **THEN** the Eat section under the days shows the restaurant and cafe names and omits the other categories

#### Scenario: Eat is empty when the catalog has no food places

- **WHEN** a visitor opens an accessible trip and every fetched catalog page has no `restaurant` or `cafe` place
- **THEN** Eat shows an empty state and does not invent restaurants

#### Scenario: Eat follows catalog pages

- **WHEN** the first places page has no restaurant or cafe and a later page within the existing pagination parameters does
- **THEN** Eat includes that later restaurant or cafe

#### Scenario: Stopped pagination does not claim a complete food list

- **WHEN** Eat stops requesting pages while the last response still reports another page
- **THEN** the section does not present the filtered rows as the complete food catalog

#### Scenario: Catalog failure stays on Eat

- **WHEN** the places request fails or the destination catalog is missing
- **THEN** Eat shows the failure or missing-catalog state with a way to retry when the request failed, and it does not invent rows

#### Scenario: Day timeline stays above Eat

- **WHEN** a visitor opens an accessible trip that has days and stops
- **THEN** those days and stops still render from `TripOut` above Eat

### Requirement: Day add-stop keeps the unfiltered place catalog

The owner control that adds a stop to a day MUST keep offering places from the destination catalog without the Eat category limit. A place whose category is not `restaurant` or `cafe` MUST remain selectable there. Guest add-stop MUST stay disabled as already specified for day edit. Eat MUST NOT replace that control.

#### Scenario: Owner can still add a non-food stop

- **WHEN** an owner opens Add stop on a day and the catalog contains a place that is not a restaurant or cafe
- **THEN** that place is offered and selecting it still adds the stop for that day

#### Scenario: Guest add-stop stays disabled

- **WHEN** a guest views a day on a trip they can open
- **THEN** Add stop stays disabled and Eat does not become a way to add a stop

### Requirement: Stay slot is unavailable and does not invent lodging

Trip detail MUST show a Stay section on an accessible trip. While public frontend config has no stays partner id, Stay MUST state that stays are unavailable. It MUST NOT show prices, availability, vendor hotel names, a booking confirmation, or a link to a lodging vendor. It MUST NOT block viewing or saving the itinerary. It MUST be visible without a login wall. The system MUST NOT add a flight section on this page.

#### Scenario: Stay is explicitly unavailable

- **WHEN** a visitor opens an accessible trip and no stays partner id is configured
- **THEN** Stay says stays are unavailable and shows no rates, hotel inventory, or vendor link

#### Scenario: Itinerary does not wait on Stay

- **WHEN** a visitor opens an accessible trip with days and stops
- **THEN** the day timeline remains usable whether or not Stay has a partner

#### Scenario: No flights section

- **WHEN** a visitor opens an accessible trip
- **THEN** the page has no flights section and no flight prices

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

### Requirement: Stay block lists suggestions or the current empty copy
The trip page Stay block MUST read `GET /api/v1/trips/{trip_id}/stays` with credentials and an abort signal. Each suggestion MUST show its name, its distance, the words for unknown price, and the words for unknown availability. The block MUST NOT render a price, a rating, or a booking link. When the list is empty, or the read fails, the block MUST show the copy "Stays are unavailable." and MUST leave the day list usable. A suggestion MUST NOT be drawn as a map marker and MUST NOT be added to the route except through the existing add-stop control. Guide-agent rows with `stop_status` `suggested` MUST stay on their existing suggestion list.

#### Scenario: Suggestions render without a booking link
- **WHEN** the stays read returns one suggestion
- **THEN** the Stay block shows that name, a distance, unknown price, and unknown availability, and it shows no booking link

#### Scenario: Empty stays keep today's copy
- **WHEN** the stays read returns an empty list
- **THEN** the Stay block shows "Stays are unavailable."

#### Scenario: A failed stays read does not blank the trip
- **WHEN** the stays read fails
- **THEN** the day list remains and the Stay block shows "Stays are unavailable."

### Requirement: Use as trip base confirms one suggestion
When the stays list is non-empty, each suggestion MUST offer a control that posts `POST /api/v1/trips/{trip_id}/stays/{place_id}/base` with credentials and an abort signal. The control MUST be absent when the list is empty. On success the page MUST refetch the trip and its GeoJSON. On failure the page MUST show the error and MUST keep the trip that was already loaded. The control MUST NOT call generate.

#### Scenario: Confirm refetches the trip
- **WHEN** the visitor uses the control and the post succeeds
- **THEN** the client refetches `GET /api/v1/trips/{trip_id}` and the trip GeoJSON

#### Scenario: Confirm failure keeps the current trip
- **WHEN** the confirm post fails
- **THEN** the loaded trip stays on screen and the error is visible

### Requirement: A routed stop shows a credited photo or the gradient
The trip page MUST read `GET /api/v1/trips/{trip_id}/media` with credentials and an abort signal. Every routed stop card MUST contain one media slot whose size is fixed for the viewport and never depends on the media result. The slot MUST be in exactly one of three states. While the media read is pending it MUST show a loading placeholder. When the media list for that stop has a usable item it MUST show that image and its credit. In every other case it MUST show the category tile: the category gradient with its icon, labelled as a category illustration and not as a photograph of the venue. A usable item has a non-empty attribution and an `https` URL with no embedded credentials. The slot MUST fall back to the category tile when the image fails to load or when the media read fails. The page MUST NOT treat a gradient or any other stock image as a photo of that place. The page MUST NOT read a media field from `PlaceOut`. Suggested and removed rows MUST NOT look up media. Narrative text MUST still render only through the existing markdown path.

#### Scenario: Credited photo is visible
- **WHEN** trip media returns one item with an `https` URL and an attribution for a routed stop
- **THEN** that stop's slot shows the image and the credit text

#### Scenario: Empty media keeps the gradient
- **WHEN** trip media returns an empty list for a routed stop
- **THEN** that stop's slot shows the category tile and no photo credit

#### Scenario: Missing attribution is not shown as a photo
- **WHEN** trip media returns an item with a URL and a blank attribution
- **THEN** that stop's slot shows the category tile

#### Scenario: A non-https URL is not shown
- **WHEN** trip media returns an item whose URL is `http` or contains credentials
- **THEN** that stop's slot shows the category tile and the browser does not request that URL

#### Scenario: Image failure keeps the gradient
- **WHEN** the image fails to load, including after the single original-file fallback
- **THEN** that stop's slot shows the category tile

#### Scenario: Pending media reserves the same space
- **WHEN** the media read has not finished
- **THEN** each routed stop shows the loading placeholder in a slot of the same size it will have afterwards

#### Scenario: The list does not shift when media arrives
- **WHEN** the media read finishes and some stops get photos while others keep the tile
- **THEN** no stop card changes height and the scroll position of the list does not move

#### Scenario: A failed media read leaves a usable trip
- **WHEN** the media read fails or times out
- **THEN** every routed stop shows the category tile, no error toast or blocking panel appears, and the day list stays usable

### Requirement: New wire types come from OpenAPI
The stays and media types MUST come from `types/generated/api.d.ts` after `npm run gen:types`. The generated file MUST NOT be hand-edited. The trip page MUST NOT send a field that OpenAPI does not define.

#### Scenario: Types are generated
- **WHEN** the OpenAPI document includes the stays and media schemas
- **THEN** the client types for those payloads are the generated types

### Requirement: A stored anchor is labeled apart from the route start

When `GET /api/v1/trips/{id}` returns `discovery_anchor` and `search_area`, the trip page MUST show the anchor's canonical name and MUST show the route start from `preferences.base_lat` and `preferences.base_lng` when those numbers exist, otherwise the destination center, as a separate fact. The page MUST NOT draw the search area on the map and MUST NOT invent coordinates for it. When those two keys are absent, the trip page MUST look as it does today.

#### Scenario: A located trip names both facts

- **WHEN** the trip payload includes a discovery anchor whose coordinates differ from the preference base
- **THEN** the page shows the anchor name and a separate route-start label, and the map is unchanged aside from the existing route

#### Scenario: A legacy trip page does not grow

- **WHEN** the trip payload has no `discovery_anchor` key and no `search_area` key
- **THEN** the page does not show an anchor line or a search-area line

### Requirement: Trip hero shows one credited area or stop photo, or no photo claim
The top of the trip detail MUST show a hero area of fixed size. The hero MUST choose its picture in this order: first the destination's area photo when it is not a stock photo; then the photo of the first routed stop, in day and stop order, that has a usable media item; then the destination's area photo when it is a stock photo; then none. An area photo MUST be captioned with the area name and the credit. A stop photo MUST be captioned with that stop's name and the credit. A stock photo MUST also carry the visible label required by the stock requirement. When there is no photo, while media is pending, or when the image fails, the hero MUST show a category gradient banner that makes no claim of being a photograph and no photo caption. The hero MUST NOT show any image that the API did not return for this trip's destination or its stops, and MUST NOT change size when media arrives. The hero MUST NOT show a lower-ranked photo and later replace it with a higher-ranked one: while the area read is pending the hero MUST NOT choose a stop photo or a stock photo, and an area stock photo MUST NOT be chosen until the trip media read has settled. A failed read counts as settled with no photo.

#### Scenario: Area photo wins over a stop photo
- **WHEN** the area read returns a Wikimedia photo and day 1 stop 2 also has usable media
- **THEN** the hero shows the area photo captioned with the area name and credit

#### Scenario: Hero shows the first credited stop photo
- **WHEN** the area read returns no items and day 1 stop 2 and day 2 stop 1 both have usable media
- **THEN** the hero shows the day 1 stop 2 photo with that stop's name and credit

#### Scenario: Real stop photo beats stock
- **WHEN** the area read returns only a stock photo and a routed stop has usable media
- **THEN** the hero shows the stop photo, not the stock photo

#### Scenario: Stock photo is the last photo choice
- **WHEN** the area read returns a stock photo and no routed stop has usable media
- **THEN** the hero shows the stock photo with the stock label

#### Scenario: No usable photo keeps a banner
- **WHEN** the area read returns no items and no routed stop has a usable media item
- **THEN** the hero shows the gradient banner without a photo caption

#### Scenario: No downgrade swap
- **WHEN** the trip media read has returned a stop photo and the area read is still pending
- **THEN** the hero keeps showing the loading banner, and when the area photo arrives it is shown, and the stop photo is never shown first

#### Scenario: Area read failure falls through
- **WHEN** the area read fails after its retry and a routed stop has usable media
- **THEN** the hero shows the stop photo and no error message appears

#### Scenario: Hero image failure shows the banner
- **WHEN** the hero image fails to load
- **THEN** the hero shows the gradient banner at the same size

### Requirement: Provider images load at a standard thumbnail width
When a photo URL is a Wikimedia Commons original (host `upload.wikimedia.org`, path under `/wikipedia/commons/` and not already a thumbnail), the client MUST request Wikimedia's thumbnail for it instead of the original. The requested width MUST be the smallest of 250, 330, 500, 960, 1280, 1920 that covers the displayed size at the device pixel ratio, and MUST NOT be any other width. Tracking query parameters on the original URL MUST NOT be sent on the thumbnail request. For a file type without a raster thumbnail rule, the client MUST request the original URL unchanged. A URL on any other host MUST be requested unchanged. If a thumbnail request fails, the client MUST try the original URL once and then show the category tile. Image bytes MUST come from the provider and MUST NOT be requested through the API origin.

#### Scenario: A phone-size slot gets a small thumbnail
- **WHEN** a stop slot displays at 144 CSS pixels wide on a 2x display
- **THEN** the browser requests the 330 px Wikimedia thumbnail for that file, not the original

#### Scenario: The hero gets a larger standard width
- **WHEN** the hero displays at 720 CSS pixels wide on a 1x display
- **THEN** the browser requests the 960 px thumbnail

#### Scenario: Never a non-standard width
- **WHEN** any Wikimedia photo is displayed at any viewport width
- **THEN** every requested thumbnail width is one of the standard widths

#### Scenario: Other hosts are unchanged
- **WHEN** a usable item has an `https` URL on a host other than `upload.wikimedia.org`
- **THEN** the browser requests that URL as given

#### Scenario: Thumbnail failure falls back once
- **WHEN** the thumbnail request fails
- **THEN** the browser requests the original URL once, and if that also fails the slot shows the category tile

### Requirement: Photos load without blocking or jumping the page
Photos below the first screen MUST load lazily and decode off the main path. The hero image MUST be requested with high priority. A photo MUST fade in over its placeholder or tile rather than appear abruptly. The itinerary text, the day list, and the map MUST be usable before any photo has loaded.

#### Scenario: Off-screen photos are not requested early
- **WHEN** the trip page opens and a stop's slot is far below the first screen
- **THEN** that stop's image is not requested until it nears the viewport

#### Scenario: Text is usable before photos
- **WHEN** the media read is slow
- **THEN** stop names, times, and notes are readable and selectable while the placeholders show

### Requirement: Photo credits and alt text are honest plain text
Every photo shown MUST have a visible caption with the provider's source label and the attribution, with no hover needed: `wikimedia` as "Wikimedia Commons", `osm` as "OpenStreetMap", `opentripmap` as "OpenTripMap", and any other source shown by attribution alone. A `pexels` item has no source label because its attribution already names Pexels. The caption and attribution MUST render as plain text and MUST NOT render as HTML. The image alt text MUST NOT state that the image is a photograph of that exact venue, and an area photo's alt text MUST NOT state that it is a photograph of the destination's exact location. A stock photo's alt text MUST say it is a stock photo. A long attribution MUST be cut visually without hiding the source label, and the full text MUST remain available to assistive technology.

#### Scenario: Caption shows source and credit
- **WHEN** a Wikimedia item has attribution "Jane Doe"
- **THEN** the caption reads "Wikimedia Commons · Jane Doe" as text

#### Scenario: Stock caption has no duplicate provider name
- **WHEN** a `pexels` item has attribution "Photo by Jane Doe on Pexels"
- **THEN** the caption reads "Photo by Jane Doe on Pexels" and does not repeat "Pexels" as a separate label

#### Scenario: Markup in a credit is not rendered
- **WHEN** an attribution contains angle brackets or a script tag
- **THEN** it appears as literal text and nothing executes

#### Scenario: Alt text makes no exact-venue claim
- **WHEN** a photo is shown for a stop named "Asad Gate"
- **THEN** the alt text does not say it is a photo of Asad Gate

#### Scenario: Area alt text names the area as context only
- **WHEN** an area photo is shown for the area "Dhaka"
- **THEN** the alt text reads like "Image from Wikimedia Commons related to Dhaka" and does not say it is a photo of an exact place

#### Scenario: Stock alt text says stock
- **WHEN** a stock photo is shown for the area "Dhaka"
- **THEN** the alt text says it is a stock photo related to Dhaka

### Requirement: Trip media is a quiet, cached enhancement
The trip media read MUST be treated as optional. A successful result MUST be reused for a period instead of being refetched on every focus change. A failed read MUST NOT raise a toast, MUST NOT replace any part of the trip page with an error panel, and MUST NOT block the other trip reads. The read MUST keep at most one bounded retry.

#### Scenario: Focus does not refetch photos
- **WHEN** the visitor switches away from the tab and back shortly after photos loaded
- **THEN** the media read is not repeated

#### Scenario: Failure is silent
- **WHEN** the media read fails after its one retry
- **THEN** the page shows category tiles and the hero banner and no error message about photos

### Requirement: The destination area photo read is quiet, cached, and keyed by destination
The trip detail MUST read the area photo through the API client for the trip's `destination_id`, once per destination for a period instead of on every focus change, and MUST pass an abort signal so leaving the page cancels it. The read MUST be treated as optional: a failed read MUST NOT raise a toast, MUST NOT replace any part of the trip page with an error panel, MUST NOT block the trip, route, or stop media reads, and MUST keep at most one bounded retry. The read MUST NOT be sent when the trip has no destination id. The client MUST NOT invent an area name or photo when the read returns none.

#### Scenario: One read per destination
- **WHEN** the visitor opens two trips to the same destination in one session
- **THEN** the area photo read is made once

#### Scenario: Focus does not refetch
- **WHEN** the visitor leaves the tab and returns shortly after the hero loaded
- **THEN** the area read is not repeated

#### Scenario: Failure is silent
- **WHEN** the area read fails after its one retry
- **THEN** the trip page shows no photo error, and the hero uses the next choice in its order

#### Scenario: Leaving cancels the read
- **WHEN** the visitor navigates away while the area read is in flight
- **THEN** the request is aborted

### Requirement: Stock photos are labelled and never presented as the destination itself
A photo whose `source` is `pexels` MUST show a visible "Stock photo" label on the hero in addition to its credit. The caption of a stock photo MUST use the area name only as context, and the hero MUST NOT describe it as the place's own or exact photo. A stock photo MUST NOT be shown on a stop slot.

#### Scenario: Stock label on the hero
- **WHEN** the hero shows a `pexels` photo
- **THEN** a visible "Stock photo" label and the plain-text credit are shown with it

#### Scenario: No stock label on a real photo
- **WHEN** the hero shows a Wikimedia photo
- **THEN** no "Stock photo" label is shown

#### Scenario: Stock never on a stop slot
- **WHEN** a trip media item for a stop has source `pexels`
- **THEN** the stop slot shows the category tile, not that image

### Requirement: Hero loading is stable, continuous, and readable
The hero MUST keep one aspect ratio and size from first paint, so a late or failed photo never moves the page. The category gradient MUST be the base layer for the hero's whole life, with a soft shimmer while photos are pending, and a photo MUST fade in over it. The hero image MUST be requested immediately with high fetch priority, and MUST declare accurate `sizes` for the box it fills. The caption MUST sit on a scrim that keeps the text readable on a bright photo. When the visitor prefers reduced motion, the shimmer and the fade MUST NOT animate. The itinerary text, the day list, and the map MUST be usable before the hero photo has loaded.

#### Scenario: No layout shift
- **WHEN** the hero photo arrives after the page has rendered
- **THEN** the hero box keeps the same size and the content below does not move

#### Scenario: Photo fades over the gradient
- **WHEN** the hero photo finishes loading
- **THEN** it fades in over the gradient base instead of replacing it abruptly

#### Scenario: Reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** the shimmer does not animate and the photo appears without a fade

#### Scenario: Caption is readable
- **WHEN** the hero photo is bright
- **THEN** the caption text stays legible against its scrim

#### Scenario: Text before photo
- **WHEN** the area read is slow
- **THEN** the itinerary text, day list, and map are usable while the hero shows its loading banner

### Requirement: Trip detail reads as an editorial guidebook

On an accessible trip detail page, the itinerary MUST read as a published guidebook rather than a dense admin dump: each day MUST have a clear chapter-style heading (day number and, when Option A narrative title is present, that title), stop rows MUST keep a consistent visual rhythm with the existing fixed media slot before stop identity and times, and preference / status metadata MUST sit in a secondary header band that does not overpower the day chapters. Existing media honesty, markdown-only narrative, Eat catalog placement under the itinerary, stay block, claim/delete, and owner day-edit contracts MUST still hold. The system MUST NOT invent trip titles, destination names, stop photos, or narrative when the API or Option A cache does not provide them.

#### Scenario: Days appear as chapters

- **WHEN** a visitor opens an accessible trip with at least one day that has stops
- **THEN** each day is visually grouped under a chapter-style heading and stop rows remain ordered from `TripOut.places`

#### Scenario: Empty narrative still shows the day

- **WHEN** a day has stops but no Option A narrative title or prose
- **THEN** the day chapter still renders with its day number and stops and does not invent prose

#### Scenario: Media and Eat contracts stay under the polish

- **WHEN** the guidebook layout is shown
- **THEN** stop media slots, hero choice order, Eat under the itinerary, and list-first map rules still behave as already specified for this capability

### Requirement: Non-owner trip chrome stays quieter than owner edit tools

On trip detail, owner-only day-edit and add-stop controls MUST remain available to owners as already specified, but for guests and non-owner viewers those controls MUST stay hidden or disabled with the existing login or ownership paths and MUST NOT dominate the guidebook reading layout. Claim and delete MUST keep their existing visibility and failure-copy rules. The system MUST NOT collapse guest session-mismatch 403 into a login CTA.

#### Scenario: Guest reading an accessible guest trip

- **WHEN** a guest views a trip their session can access
- **THEN** the day chapters and map/list remain primary and day-edit controls are not presented as the main chrome

#### Scenario: Guest forbidden still has no login CTA

- **WHEN** trip GET returns 403 and the viewer is a guest
- **THEN** session-mismatch copy is shown and no login CTA is offered

### Requirement: Map and list selection motion stays intentional and reduced-motion safe

When marker and card share one selection (already required), the UI MAY use short opacity or transform motion (about 150–250ms) to reinforce the shared selection. When the user prefers reduced motion, selection MUST still update without requiring decorative motion. The system MUST NOT add animation libraries or Lottie for this polish.

#### Scenario: Selecting a stop still syncs map and list

- **WHEN** a visitor selects a stop from the list or the map
- **THEN** the matching list row and map marker share selection as already specified

#### Scenario: Reduced motion keeps selection without decorative motion

- **WHEN** the visitor has prefers-reduced-motion and selects a stop
- **THEN** selection still updates and the page does not depend on decorative animation to convey the selected stop
