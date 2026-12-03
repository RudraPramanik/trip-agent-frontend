# destinations Specification

## Purpose

Lets guests find a plannable destination on home (and explore) via search-first resolve, with hub HITL when the query is too large for one radius, then readiness/prepare—without a login wall, fake rows, or a required map pin.

## Requirements

### Requirement: Home intake is guest-reachable and uses the resolve contract

The system MUST provide destination intake on the home page. Guests MUST be able to use it (no login wall). Primary intake MUST call `GET /api/v1/destinations/resolve` through the existing cookie-aware HTTP gateway (credentials included, abortable) with query parameter `q`. The payload MUST be the generated `DestinationResolveOut` from the success envelope (`kind`: `destination` | `hubs` | `ambiguous`). The system MUST NOT invent destinations, MUST NOT invent a `search_available` field, MUST NOT require authentication to resolve, and MUST NOT require a map pin or `base_lat` / `base_lng` to select a destination. Existing `GET /api/v1/destinations/search` MAY remain available as a listing client but MUST NOT be the primary home intake path.

#### Scenario: Guest can resolve a city

- **WHEN** a guest opens home and types a city-scale query of at least two characters (e.g. Darjeeling)
- **THEN** after a short debounce the system requests `GET /api/v1/destinations/resolve?q=` with credentials and, when `kind` is `destination`, shows that destination for selection (or empty UI) without requiring map coordinates

#### Scenario: Country or oversized query shows hub HITL

- **WHEN** resolve returns `kind` `hubs`
- **THEN** the UI presents hub options (chips or list) and MUST NOT start prepare/generate against a country centroid alone

#### Scenario: Ambiguous query shows candidates

- **WHEN** resolve returns `kind` `ambiguous`
- **THEN** the UI presents the candidate list for explicit selection

#### Scenario: Query shorter than two characters

- **WHEN** the trimmed search query has length less than 2
- **THEN** the system MUST NOT request `/api/v1/destinations/resolve` and MAY show helper text that at least two characters are required (not a blocking red error)

#### Scenario: Empty result

- **WHEN** resolve succeeds with no selectable destination, hubs, or candidates
- **THEN** the system shows empty UI and MUST NOT invent placeholder destinations

### Requirement: Resolve is debounced and rate-limit aware

The system MUST debounce the value used for resolve so rapid typing does not send one request per keystroke (about 300ms of stability). The resolve query MUST NOT automatically retry when the failure is HTTP 404 or HTTP 429 / API code `rate_limit_exceeded`. On HTTP 429 or `rate_limit_exceeded`, the existing query-error toast MUST appear, the results area MUST show rate-limit copy (not the generic resolve-failure copy), and the search control MUST be disabled for a bounded cool-down: prefer the response `Retry-After` value when present and valid, otherwise at least about 10 seconds (not the previous ~2 second flash). The system MUST NOT add a second custom toast stack for this case. On HTTP 404, the results area MUST show that no place matched the query and MUST NOT offer a retry control that immediately re-fires the same failing `q` as the primary action; the visitor MAY edit the query instead. Network or 5xx failures MUST use the existing error toast and the results area MUST show error plus retry, not an infinite spinner. Those non-404/429 failures MAY keep at most one automatic retry.

#### Scenario: Rapid typing

- **WHEN** the visitor types several characters faster than the debounce window
- **THEN** the number of resolve requests is visibly lower than the number of keystrokes

#### Scenario: Resolve rate limited

- **WHEN** resolve returns 429 or `rate_limit_exceeded`
- **THEN** an error toast is shown, the results area shows rate-limit copy, the search input is disabled for the cool-down window, and the client does not automatically re-request that same resolve

#### Scenario: Resolve not found

- **WHEN** resolve returns HTTP 404 for a typed query
- **THEN** the results area shows that no place matched, the client does not automatically retry that query, and the copy is distinct from the rate-limit message

#### Scenario: Resolve network or 5xx

- **WHEN** resolve fails with a network error or 5xx after the allowed retry
- **THEN** an error toast is shown and the results area offers retry instead of spinning forever

### Requirement: Hub and candidate lists render unique destination ids

When resolve returns `kind` `hubs` or `kind` `ambiguous`, the UI MUST render at most one row or chip per destination `id`. If the payload contains duplicate ids, the client MUST keep the first occurrence and drop later duplicates before mapping to React list keys. List keys MUST remain unique across the rendered children.

#### Scenario: Duplicate candidate ids do not warn

- **WHEN** resolve returns two ambiguous candidates with the same `id`
- **THEN** the UI shows a single selectable row for that id and does not render two list children with the same key

#### Scenario: Distinct hubs stay distinct

- **WHEN** resolve returns hubs with different ids
- **THEN** each hub remains selectable and visible

### Requirement: Selecting a result writes destination into the URL

Selecting a destination, hub, or ambiguous candidate MUST write `?destination=<destination id>` into the URL (replace or push) for home or the configured result path. Destination selection MUST NOT be stored in a client global store. The header Search control MUST NOT be what performs this selection. After selection, readiness/prepare and navigate to `/generate?destination=` MUST follow the existing contracts; HTTP 409 `destination_not_ready` on generate remains a readiness gate.

#### Scenario: Select a resolve hit

- **WHEN** the visitor activates a destination row or hub chip
- **THEN** the URL includes `?destination=` with that destination’s id

#### Scenario: Hub selection uses existing pipeline

- **WHEN** the visitor selects a suggested hub
- **THEN** readiness, prepare, and generate use that hub id like any other city destination

### Requirement: Readiness is warn-and-allow after URL selection

When `?destination=` has a non-empty id, the system MUST request `GET /api/v1/destinations/{destination_id}/readiness` through the gateway (credentials included, abortable). The payload MUST be the generated `DestinationReadinessOut` shape. The system MUST show `tier`, `score`, `place_count`, `enriched_pct`, `indexed_pct`, and `message` when present. Generate MUST stay enabled for `ready`, `limited`, and `sparse`. `limited` MUST show the API `message` inline. `sparse` MUST show that message more prominently (for example amber vs neutral) and MUST NOT disable Generate. The system MUST NOT invent `search_available` and MUST NOT hard-block sparse.

When `?destination=` is missing or empty, the system MUST NOT fetch readiness and MUST NOT show the readiness card (search UI stays visible).

#### Scenario: Ready destination

- **WHEN** readiness succeeds with `tier` `ready`
- **THEN** the card shows the readiness fields and Generate is enabled with no warning required

#### Scenario: Limited destination

- **WHEN** readiness succeeds with `tier` `limited`
- **THEN** Generate is enabled and the API `message` is shown inline

#### Scenario: Sparse destination

- **WHEN** readiness succeeds with `tier` `sparse`
- **THEN** Generate is still enabled and the API `message` is shown more prominently than the limited warning

#### Scenario: No destination selected

- **WHEN** home has no `destination` query param
- **THEN** no readiness request is made and no readiness card is shown

### Requirement: Readiness failures are empty UI, not fake data

HTTP 404 for a destination id MUST show a not-found panel and MUST NOT render a fake tier or score. Network or 5xx on readiness MUST use the existing error toast and the card area MUST show error plus retry, not an infinite spinner.

#### Scenario: Unknown destination id

- **WHEN** `?destination=` is a uuid the API does not know (404)
- **THEN** the system shows not-found copy and does not render readiness metrics

#### Scenario: Readiness network or 5xx

- **WHEN** readiness fails with a network error or 5xx after the allowed retry
- **THEN** an error toast is shown and the card area offers retry instead of spinning forever

### Requirement: Generate CTA does not start planner generate

The Generate control MUST remain enabled at every readiness tier shown. When a destination id is present, activating Generate MUST navigate to `/generate?destination=<id>`. It MUST NOT call `POST /api/v1/planner/generate`, MUST NOT open an SSE client, and MUST NOT import the planner stream client. Helper text MAY say compose is next. Destinations MUST NOT own the compose form.

#### Scenario: Generate click does not generate

- **WHEN** the visitor activates Generate on a selected destination (including `sparse`)
- **THEN** the app navigates to `/generate?destination=` with that destination’s id and the network has no `POST /api/v1/planner/generate` from that click

#### Scenario: Sparse Generate still navigates

- **WHEN** readiness succeeds with `tier` `sparse` and the visitor activates Generate
- **THEN** Generate is not disabled and navigation to `/generate?destination=` still occurs

### Requirement: Destinations HTTP stays out of the page and the header

Home MUST compose destinations UI only. It MUST NOT call the JSON gateway or own search/readiness server-state queries. Features MUST NOT import each other’s HTTP modules. Auth chrome MUST NOT import destinations HTTP.

#### Scenario: Home does not own fetch

- **WHEN** home renders search and (when selected) readiness
- **THEN** the page module does not call the JSON gateway or a server-state query hook directly

#### Scenario: Header does not resolve

- **WHEN** the header Search control is activated
- **THEN** that activation alone does not request `/api/v1/destinations/resolve`
