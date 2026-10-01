## MODIFIED Requirements

### Requirement: Selecting a result writes destination into the URL

Selecting a destination, hub, or ambiguous candidate MUST write `?destination=<destination id>` into the URL (replace or push) for home or the configured result path. Destination selection MUST NOT be stored in a client global store. The header Search control MUST NOT be what performs this selection. After selection, the quiet place-count gate and navigate to `/generate?destination=` MUST follow the existing HTTP contracts; HTTP 409 `destination_not_ready` on generate remains a readiness gate.

On home, once a destination id is selected, the search field MUST be replaced by a selected-place chip with a clear control, and the field MUST NOT remain typeable. Other resolve rows, hub chips, and candidate rows MUST NOT remain in the document. The chip MUST show the selected place’s display name (and country when the selected row has one). When the selected row has a display name, the system MUST carry that name only as a display-only URL value. The system MUST NOT send that label as a new API field. When a destination id is present and no display label is available, the chip MUST NOT show the raw destination id. Activating clear MUST remove `destination` and any display-only label from the URL, restore a typeable empty search field, and MUST NOT show resolve results until the visitor types a new query of at least two characters.

Hub and ambiguous lists MUST stay visible until the visitor picks one option. A country or region query MUST NOT become a selected chip by itself.

Explore destination search, including the change-place surface, MUST stay a typeable search. Selecting a place there MUST NOT lock that field into a chip.

#### Scenario: Select a resolve hit

- **WHEN** the visitor activates a destination row or hub chip on home
- **THEN** the URL includes `?destination=` with that destination’s id, the search field becomes a chip for that place with a clear control, and the other resolve options are not in the document

#### Scenario: Hub selection uses existing pipeline

- **WHEN** the visitor selects a suggested hub
- **THEN** the quiet place-count gate and generate use that hub id like any other city destination

#### Scenario: Clear restores search

- **WHEN** a place is selected on home and the visitor activates the chip’s clear control
- **THEN** `destination` is removed from the URL, the search field is typeable and empty, and no resolve options are shown

#### Scenario: Oversized query stays a list

- **WHEN** resolve returns `kind` `hubs` or `ambiguous` and the visitor has not picked a row
- **THEN** the hub or candidate options stay available and the search field stays typeable

#### Scenario: Explore search stays typeable

- **WHEN** a visitor opens Explore change-place or the empty Explore search with or without `?destination=`
- **THEN** the destination field remains typeable and is not replaced by a locked chip

## REMOVED Requirements

### Requirement: Readiness is warn-and-allow after URL selection

**Reason**: Home no longer shows tier, score, enrichment, index percent, or tier warning copy. The place-count floor still gates generate.
**Migration**: Use "Home readiness is a quiet place-count gate".

### Requirement: Generate CTA does not start planner generate

**Reason**: Generate is offered only when the catalog meets the place floor. The click still must not start planner generate.
**Migration**: Use "Generate trip does not start planner generate".

## ADDED Requirements

### Requirement: Home readiness is a quiet place-count gate

When `?destination=` has a non-empty id, the system MUST request `GET /api/v1/destinations/{destination_id}/readiness` through the gateway (credentials included, abortable). The payload MUST be the generated `DestinationReadinessOut` shape. The home surface MUST NOT show `tier`, `score`, `place_count`, `enriched_pct`, `indexed_pct`, or the readiness `message` as a quality warning. The system MUST NOT invent `search_available`.

When `place_count` is at least 10, including `tier` `ready`, `limited`, and `sparse`, the surface MUST offer **Generate trip** and MUST NOT require a get-places action first. When `place_count` is below 10, the surface MUST offer **Get places for this trip** and MUST NOT offer generate navigation. The system MUST NOT start prepare until the visitor activates that control.

Activating **Get places for this trip** MUST `POST /api/v1/destinations/{destination_id}/prepare` through the cookie-aware JSON gateway (credentials included, abortable, no automatic retry). The request MUST omit `radius_km`. HTTP 200 with `status=ready` MUST refetch readiness and MUST NOT start a long wait. HTTP 202 with `status=preparing` MUST poll readiness about every 2 seconds for up to about 120 seconds and MUST show a single non-metric status line while that wait runs. The first empty poll MUST NOT be treated as failure. When a poll reaches at least 10 places, polling MUST stop and **Generate trip** MUST replace the get-places action. If the wait ends still below 10 places, the surface MUST say there are not enough places yet and MUST keep get-places available. That copy MUST NOT describe a login problem. HTTP 429 or `rate_limit_exceeded` MUST show the existing error toast and briefly disable the get-places control (about 2 seconds).

When `?destination=` is missing or empty, the system MUST NOT fetch readiness and MUST NOT show the place-count gate.

#### Scenario: Catalog already meets the floor

- **WHEN** readiness succeeds with `place_count` of at least 10
- **THEN** **Generate trip** is available, get-places is not required, and tier, score, enriched percent, indexed percent, and the readiness message are not shown

#### Scenario: Catalog is short

- **WHEN** readiness succeeds with `place_count` below 10 and the visitor has not activated get-places
- **THEN** **Get places for this trip** is the action, generate navigation is not offered, and prepare has not been requested

#### Scenario: Get places starts a quiet wait

- **WHEN** a guest activates **Get places for this trip** and prepare returns HTTP 202
- **THEN** the system polls readiness without showing tier or index metrics, and a single status line is shown until the floor is met or the wait ends

#### Scenario: Get places reaches the floor

- **WHEN** a readiness poll during that wait returns `place_count` of at least 10
- **THEN** polling stops and **Generate trip** is shown

#### Scenario: Get places times out short

- **WHEN** about 120 seconds pass and `place_count` is still below 10
- **THEN** polling stops, the surface says there are not enough places yet, and get-places can be used again

#### Scenario: Sparse catalog already at the floor

- **WHEN** readiness succeeds with `tier` `sparse` and `place_count` of at least 10
- **THEN** **Generate trip** is available and no sparse warning is shown

#### Scenario: No destination selected

- **WHEN** home has no `destination` query param
- **THEN** no readiness request is made and the place-count gate is not shown

### Requirement: Generate trip does not start planner generate

When `place_count` is at least 10, activating **Generate trip** MUST navigate to `/generate?destination=<id>`. It MUST NOT call `POST /api/v1/planner/generate`, MUST NOT open an SSE client, and MUST NOT import the planner stream client. Destinations MUST NOT own the compose form. When `place_count` is below 10, the get-places action MUST NOT navigate to compose.

#### Scenario: Generate trip click does not generate

- **WHEN** the visitor activates **Generate trip** on a selected destination whose `place_count` is at least 10
- **THEN** the app navigates to `/generate?destination=` with that destination’s id and the network has no `POST /api/v1/planner/generate` from that click

#### Scenario: Sparse generate still navigates

- **WHEN** readiness succeeds with `tier` `sparse`, `place_count` of at least 10, and the visitor activates **Generate trip**
- **THEN** navigation to `/generate?destination=` still occurs

#### Scenario: Short catalog does not open compose

- **WHEN** readiness `place_count` is below 10
- **THEN** there is no generate navigation, and get-places does not open `/generate`
