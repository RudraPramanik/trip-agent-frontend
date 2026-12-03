## MODIFIED Requirements

### Requirement: Guests can compose on generate without a login wall

The system MUST provide a compose surface at `/generate`. Guests MUST be able to open it (no required-auth wrapper). `destination_id` MUST come from the `destination` query parameter already written by home selection. The compose payload MUST match generated `PlanRequest`: required `destination_id` and `raw_input`, optional `days`, `base_lat`, `base_lng`, and `accommodation_label`. Optional `discovery_anchor` and `radius_km` MUST be sent only when the visitor has selected an anchor and `POST /api/v1/locations/search` did not return 404. The system MUST NOT invent any other field. The system MUST NOT copy `discovery_anchor` latitude or longitude into `base_lat` or `base_lng`.

#### Scenario: Guest opens compose with a destination

- **WHEN** a guest opens `/generate?destination=` with a non-empty destination id
- **THEN** the compose form is shown and that destination id is used without the visitor retyping the uuid

#### Scenario: Generate is not login-gated

- **WHEN** a guest opens `/generate` while unauthenticated
- **THEN** the page loads without a login wall

#### Scenario: Flag-off search keeps today's body

- **WHEN** `POST /api/v1/locations/search` returns 404 and the visitor submits a valid compose
- **THEN** the generate body has no `discovery_anchor` and no `radius_km`, and `base_lat` and `base_lng` stay null unless the visitor had already set a base

## ADDED Requirements

### Requirement: Compose shows a location panel when search is available

When `POST /api/v1/locations/search` succeeds, `/generate` MUST show a candidate list. Each row MUST show the candidate's location type in words (city, neighborhood, landmark, poi, address, or the other returned type). Choosing a row MUST call `POST /api/v1/locations/resolve` with that candidate's `provider` and `provider_id`. The panel MUST show the selected anchor's name apart from the route start. The route start MUST be described as the destination center when `base_lat` and `base_lng` are empty. A radius control MUST be editable when the preview strategy is `radius` or the selection is a map pin, and MUST NOT be editable when the strategy is `city_boundary` or `admin_boundary`. Preview MUST call `POST /api/v1/locations/search-area` and MUST show the strategy, the radius when present, whether fallback was used, and the description as text. The panel MUST NOT mount a new map. HTTP 429 MUST briefly disable the panel controls and MUST surface the existing rate-limit toast. The calls MUST include credentials and MUST be abortable.

Home and explore MUST keep using `GET /api/v1/destinations/resolve` to choose a destination. They MUST NOT call the location routes.

#### Scenario: Candidates show their type

- **WHEN** location search returns a city and a landmark
- **THEN** the list shows both names and a visible type label for each

#### Scenario: A picked landmark is not written into the trip base

- **WHEN** the visitor selects a landmark and submits generate
- **THEN** `discovery_anchor` is that landmark, `base_lat` and `base_lng` remain null, and the panel text says the route starts at the destination center

#### Scenario: A city boundary does not offer a radius edit

- **WHEN** the search-area preview strategy is `city_boundary`
- **THEN** the radius control is not editable and the description text is shown

#### Scenario: A map pin radius is editable

- **WHEN** the visitor sets a map pin and a radius
- **THEN** the preview request includes that radius and the panel shows the returned description

#### Scenario: Home intake is unchanged

- **WHEN** a guest searches on home
- **THEN** the page still calls `GET /api/v1/destinations/resolve` and does not call `/api/v1/locations/search`

### Requirement: Location envelopes are checked without a new dependency

The repository MUST keep fixture JSON for a search resolution, a confirmed resolve, a search area, a trip with the two new keys, and a trip without those keys. A Node script MUST fail if a fixture is missing a required field from that contract. CI MUST run that script. The script MUST NOT add an npm dependency. Generated API types MUST be produced by `npm run gen:types` and MUST NOT be hand-edited.

#### Scenario: A fixture missing the type label fails the script

- **WHEN** the search fixture omits `location_type` on a candidate
- **THEN** the contract script exits non-zero
