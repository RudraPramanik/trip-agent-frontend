## MODIFIED Requirements

### Requirement: Home search and readiness stay contract-true under the new layout

Home MUST still debounce destination resolve, require at least two characters before requesting `GET /api/v1/destinations/resolve`, present destination, hub, or ambiguous candidates from `DestinationResolveOut` until one is selected, and write `?destination=` on select without requiring a map pin. After a home selection, the search field MUST become a selected-place chip and the other options MUST leave the document. Readiness MUST be fetched only when that query is present, and the home surface MUST present it as a quiet place-count gate: **Get places for this trip** when the catalog is below 10 places, and **Generate trip** when it has at least 10, including a sparse tier. The surface MUST NOT show tier, score, enriched percent, indexed percent, or a tier warning. **Generate trip** MUST navigate to `/generate?destination=` without posting planner generate. Empty resolve, 404 destination, 429, network or 5xx, and a get-places wait that ends still short MUST remain empty or error-plus-retry UI with no invented destinations or readiness metrics.

#### Scenario: Resolve still hits the live contract

- **WHEN** a guest types a query of at least two characters on home and has not selected a place
- **THEN** after debounce the system requests `GET /api/v1/destinations/resolve?q=` with credentials and shows only returned destination, hub, or candidate rows, or the empty state

#### Scenario: Selected home search is a chip

- **WHEN** the visitor selects one returned place on home
- **THEN** the search field shows that place as a chip with a clear control, and the other resolve options are not in the document

#### Scenario: Generate from home still does not stream

- **WHEN** the visitor activates **Generate trip** on a selected destination that has at least 10 places
- **THEN** the app navigates to `/generate?destination=` and the network has no `POST /api/v1/planner/generate` from that click

## REMOVED Requirements

### Requirement: Compose keeps every PlanRequest field

**Reason**: Visitors no longer supply base latitude or base longitude, and the destination id is no longer shown. The payload still uses the same `PlanRequest` fields.
**Migration**: Use "Compose submits PlanRequest without coordinate controls".

## ADDED Requirements

### Requirement: Compose submits PlanRequest without coordinate controls

The generate compose surface MUST still submit generated `PlanRequest` fields only: required `destination_id` and `raw_input`, optional `days`, `base_lat`, `base_lng`, and `accommodation_label`. The form MUST NOT show the destination id. The form MUST NOT offer base latitude or base longitude controls, and those two fields MUST be submitted unset. Days and stay remain optional visitor fields. When a display-only place label is present, compose MUST show that label. When it is absent, compose MUST NOT show the destination id in its place. Missing destination MUST still show pick-a-destination copy with a path back to home. Streaming, cancel/abort, 409 `destination_not_ready`, clarification as a fresh POST, and `itinerary_done` navigation MUST keep the existing planner contracts.

#### Scenario: Coordinates are not collected

- **WHEN** a visitor opens compose with a destination
- **THEN** there is no base latitude or base longitude control, and generate submits those fields unset

#### Scenario: Destination id stays off the compose surface

- **WHEN** a visitor opens compose with a destination id
- **THEN** the destination id is not visible, and a place label is shown only when a display-only label was carried with the selection

#### Scenario: Empty raw input still does not POST

- **WHEN** the visitor submits compose with empty or whitespace-only `raw_input`
- **THEN** a visible field error is shown and the network has no `POST /api/v1/planner/generate`
