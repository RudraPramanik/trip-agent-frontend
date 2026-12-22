## MODIFIED Requirements

### Requirement: Guests can compose on generate without a login wall

The system MUST provide a compose surface at `/generate`. Guests MUST be able to open it (no required-auth wrapper). `destination_id` MUST come from the `destination` query parameter already written by home selection. The compose payload MUST match generated `PlanRequest`: required `destination_id` and `raw_input`, optional `days`, `base_lat`, `base_lng`, `accommodation_label`, and `travel_dates`. Optional `discovery_anchor` and `radius_km` MUST be sent only when the visitor has selected an anchor and `POST /api/v1/locations/search` did not return 404. The system MUST NOT invent any other field. The system MUST NOT copy `discovery_anchor` latitude or longitude into `base_lat` or `base_lng`. The primary compose path MUST NOT require latitude or longitude.

#### Scenario: Guest opens compose with a destination

- **WHEN** a guest opens `/generate?destination=` with a non-empty destination id
- **THEN** the compose form is shown and that destination id is used without the visitor retyping the uuid

#### Scenario: Generate is not login-gated

- **WHEN** a guest opens `/generate` while unauthenticated
- **THEN** the page loads without a login wall

#### Scenario: Flag-off search keeps today's body

- **WHEN** `POST /api/v1/locations/search` returns 404 and the visitor submits a valid compose
- **THEN** the generate body has no `discovery_anchor` and no `radius_km`, and `base_lat` and `base_lng` stay null unless the visitor had already set a base

#### Scenario: Travel dates are submitted when typed

- **WHEN** the visitor types a free-text date and submits compose
- **THEN** the generate body includes `travel_dates` with that text
