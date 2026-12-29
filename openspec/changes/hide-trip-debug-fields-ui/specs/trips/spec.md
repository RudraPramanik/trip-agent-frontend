## MODIFIED Requirements

### Requirement: Empty places and missing narrative stay honest

When `TripOut.places` is empty, the system MUST show empty UI and MUST NOT invent stops. The trip page MUST NOT render a preference summary or chip list from `TripOut.preferences`, and MUST NOT invent a preference schema or replacement preference labels. When session narrative cache for the `trip_id` is missing (including after hard reload), the system MUST omit title/prose and MUST still show days/stops from `TripOut`. The system MUST NOT invent narrative text and MUST NOT invent a narrative API. The system MUST NOT read narrative fields from `TripOut` that OpenAPI does not define.

#### Scenario: Empty places

- **WHEN** trip GET succeeds with an empty `places` array
- **THEN** the detail shows empty stop UI and does not invent stops

#### Scenario: Hard reload drops Option A prose

- **WHEN** the visitor hard-reloads a trip whose Option A cache is gone
- **THEN** days/stops from `TripOut` still show and no fake narrative prose is invented

#### Scenario: Preference keys stay off the page

- **WHEN** trip GET returns `preferences` with keys such as `budget`, `base_lat`, `base_lng`, `interests`, `include_offbeat`, or `include_trekking`
- **THEN** the trip page does not show those raw keys or invented preference labels

### Requirement: Claim trip with distinct failure copy

The system MUST allow an authenticated viewer to claim an unclaimed trip they may claim via `POST /api/v1/trips/{trip_id}/claim` as an API envelope whose `data` matches generated `TripOut`. The primary claim control MUST live on trip detail. Guests MUST NOT successfully claim — the control MUST be disabled or hidden, and a 401 MUST surface a login CTA rather than a success toast. The guest claim login CTA MUST NOT show helper text that claim needs a matching session after login or that FRONTEND_URL bounce is unfinished. On successful claim, list and trip detail caches for that trip (and geojson when present) MUST be invalidated. Claim failure copy MUST be distinct by case: not authenticated (login CTA); session mismatch (different-session copy with **no** login-as-fix); already claimed or ownership conflict (clear cannot-claim / already-claimed copy). The system MUST NOT collapse all claim failures into one generic “couldn’t claim” message. Claim mutations MUST NOT auto-retry. The system MUST NOT invent backend error codes that OpenAPI does not define.

#### Scenario: Claim succeeds when eligible

- **WHEN** an authenticated viewer with a matching session claims an unclaimed trip and the API returns success
- **THEN** the trip reflects the claimed state and list/detail caches for that trip are refreshed

#### Scenario: Claim while guest

- **WHEN** a guest views trip detail or a claim is attempted without login
- **THEN** claim is not presented as success and a login path is used (disabled/hidden control and/or 401 login CTA), and the matching-session / FRONTEND_URL helper sentence is absent

#### Scenario: Claim session mismatch

- **WHEN** claim returns 403 with guest or session-mismatch context
- **THEN** different-session copy is shown and login is not offered as the fix

#### Scenario: Claim already claimed or ownership conflict

- **WHEN** claim returns 403 or 409 indicating the trip is already claimed or cannot be claimed
- **THEN** already-claimed / cannot-claim copy is shown and it is not the session-mismatch sentence

### Requirement: A stored anchor is labeled apart from the route start

When `GET /api/v1/trips/{id}` returns `discovery_anchor` and `search_area`, the trip page MUST NOT show the anchor's canonical name as Search focus and MUST NOT show a route-start label from `preferences.base_lat` and `preferences.base_lng` or from the destination center. The page MUST NOT draw the search area on the map and MUST NOT invent coordinates for it. When those two keys are absent, the trip page MUST look as it does today.

#### Scenario: A located trip names both facts

- **WHEN** the trip payload includes a discovery anchor whose coordinates differ from the preference base
- **THEN** the page does not show Search focus or a route-start label, and the map is unchanged aside from the existing route

#### Scenario: A legacy trip page does not grow

- **WHEN** the trip payload has no `discovery_anchor` key and no `search_area` key
- **THEN** the page does not show an anchor line or a search-area line

### Requirement: Trip detail reads as an editorial guidebook

On an accessible trip detail page, the itinerary MUST read as a published guidebook rather than a dense admin dump: each day MUST have a clear chapter-style heading (day number and, when Option A narrative title is present, that title), stop rows MUST keep a consistent visual rhythm with the existing fixed media slot before stop identity and times, and day-count metadata MUST sit in a secondary header band that does not overpower the day chapters. The header MUST keep the Itinerary title and the day count. The header MUST NOT show trip status labels from the API, including `failed` or `complete`. Existing media honesty, markdown-only narrative, Eat catalog placement under the itinerary, stay block, claim/delete, and owner day-edit contracts MUST still hold. The system MUST NOT invent trip titles, destination names, stop photos, or narrative when the API or Option A cache does not provide them.

#### Scenario: Days appear as chapters

- **WHEN** a visitor opens an accessible trip with at least one day that has stops
- **THEN** each day is visually grouped under a chapter-style heading and stop rows remain ordered from `TripOut.places`

#### Scenario: Empty narrative still shows the day

- **WHEN** a day has stops but no Option A narrative title or prose
- **THEN** the day chapter still renders with its day number and stops and does not invent prose

#### Scenario: Media and Eat contracts stay under the polish

- **WHEN** the guidebook layout is shown
- **THEN** stop media slots, hero choice order, Eat under the itinerary, and list-first map rules still behave as already specified for this capability

#### Scenario: Failed trip keeps title and day count

- **WHEN** a visitor opens a trip whose status is `failed`
- **THEN** the header still shows Itinerary and the day count, and it does not show `failed`

## ADDED Requirements

### Requirement: My trips guest login has no bounce helper

When a guest opens My trips, the system MUST offer Login and MUST NOT show helper text that login may land on the API JSON page until FRONTEND_URL bounce exists.

#### Scenario: Guest My trips login CTA

- **WHEN** a guest opens `/trips`
- **THEN** Login is available and the API JSON page / FRONTEND_URL bounce helper sentence is absent
