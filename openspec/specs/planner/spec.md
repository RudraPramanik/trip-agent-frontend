# planner Specification

## Purpose

Lets guests compose a plan request and run abortable planner generate as a POST SSE stream, including clarification as a fresh generate, without treating the stream blob as the durable trip.

## Requirements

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

### Requirement: Invalid or missing compose does not start generate

Client-invalid compose MUST show visible field errors and MUST NOT request `POST /api/v1/planner/generate`. Trimmed `raw_input` length less than 1 is invalid. When `destination` is missing or empty, the system MUST show pick-a-destination copy with a way back to home, MUST NOT invent a destination uuid, and MUST NOT POST generate.

#### Scenario: Empty raw input

- **WHEN** the visitor submits compose with empty or whitespace-only `raw_input`
- **THEN** a visible field error is shown and the network has no `POST /api/v1/planner/generate`

#### Scenario: Missing destination query

- **WHEN** the visitor opens `/generate` with no `destination` query param
- **THEN** pick-a-destination UI is shown, no compose POST is made, and no destination uuid is invented

### Requirement: Generate is abortable POST SSE not EventSource or JSON envelope

Starting generate MUST `POST /api/v1/planner/generate` with credentials included, `Accept: text/event-stream`, a JSON `PlanRequest` body, and an `Idempotency-Key` header (1–128 characters) for that intentional submit. The request MUST be abortable by aborting the underlying HTTP fetch (unmount, route change, and explicit Cancel). The system MUST parse `event:` / `data:` frames. The system MUST NOT use browser `EventSource`. The system MUST NOT send this POST through the JSON envelope client (that client times out and JSON-parses the body). The system MUST NOT auto-retry a full generate without explicit user action. Unknown event names MUST be ignored. The generate limiter is 10/min; HTTP 429 or API code `rate_limit_exceeded` MUST show the existing error toast and briefly disable submit (about 2 seconds).

#### Scenario: Valid submit starts generate

- **WHEN** compose is valid and the visitor submits
- **THEN** the network shows `POST /api/v1/planner/generate` with credentials (SSE stream or a pre-stream JSON error)

#### Scenario: Cancel or leave aborts the HTTP request

- **WHEN** a generate is in flight and the visitor cancels or navigates away
- **THEN** the client aborts the fetch (network shows canceled) and the API background task MUST cancel within a few seconds — stopping the reader without aborting fetch is not sufficient

#### Scenario: Generate is rate limited

- **WHEN** generate returns 429 or `rate_limit_exceeded` before a stream
- **THEN** an error toast is shown, submit is briefly disabled, and the system MUST NOT auto-retry generate

#### Scenario: Submit includes Idempotency-Key

- **WHEN** compose is valid and the visitor submits
- **THEN** the POST includes `Idempotency-Key` with length between 1 and 128

### Requirement: Pre-stream destination-not-ready is a JSON gate not SSE

When generate returns HTTP 409 with code `destination_not_ready` before an event stream, the system MUST treat the body as a JSON error, MUST NOT parse it as SSE frames, and MUST show the API message plus a way back to home readiness (`/?destination=`). Other pre-stream failures (401, 422, 5xx, network) MUST show a typed error toast and panel, not an infinite spinner.

#### Scenario: Destination not ready

- **WHEN** generate returns 409 `destination_not_ready` as JSON
- **THEN** the UI shows that error plus a link to `/?destination=` and does not parse the body as SSE frames

#### Scenario: Pre-stream network or 5xx

- **WHEN** generate fails before a stream with a network error or 5xx
- **THEN** a typed error toast and panel are shown and the UI does not hang on a spinner

### Requirement: Progress may omit tool events

While streaming, the system MUST surface progress when `preferences_done`, `phase_changed`, `tool_*`, or `validation_done` events are present. Progress MUST be presented as a **single** visitor-facing status line whose phrase is revealed **word by word** (typewriter-style), using curated product language mapped from those existing SSE events. The system MUST **replace** (not accumulate) the active phrase when a later mapped event arrives. Visitor-facing progress MUST NOT use a multi-step checklist/stepper grid or a multi-line event log as the primary progress UI. Visitor-facing progress copy MUST NOT expose raw tool names, internal phase identifiers, or developer log dumps as the primary UI. A cache hit that omits `tool_*` events MUST NOT be treated as an error; progress MAY jump toward done. Cancel MUST still abort the underlying fetch. The progress region MUST remain an `aria-live="polite"` (or equivalent) live region while streaming.

#### Scenario: Cache hit without tool events

- **WHEN** the stream reaches a terminal without `tool_*` events
- **THEN** the UI does not show a tool-missing error and MAY jump toward done

#### Scenario: Progress streams as a single replaceable phrase

- **WHEN** generate is streaming and progress events arrive
- **THEN** the visitor sees one active status phrase at a time, revealed word by word, and does not see a stepper grid or multi-line event list as the primary progress UI

#### Scenario: Progress uses product language

- **WHEN** generate is streaming and progress events arrive
- **THEN** the visitor sees journey-oriented product phrases and does not see raw tool names as the primary progress copy

#### Scenario: Clarification resets progress

- **WHEN** the visitor submits a clarification answer and a fresh generate starts
- **THEN** the streaming status resets (empty / starting phrase) rather than continuing the prior phrase transcript

### Requirement: Terminal itinerary_done navigates only with trip_id

On `itinerary_done`, the system MUST navigate to `/trips/{trip_id}` only when `trip_id` is a non-empty string. Missing `trip_id` MUST show an error panel and MUST NOT navigate to an undefined trip. The system MUST NOT treat the SSE itinerary blob as the long-term trip model. Planner UI and the planner stream client MUST NOT `GET /trips/{id}` — durable trip loading belongs to the trips capability. If day title or narrative is present on `itinerary_done`, the system MAY cache it in session UI state keyed by `trip_id`; a hard reload MAY lose that prose. The system MUST NOT invent a narrative API.

The `/trips/{id}` route MUST exist so navigation does not 404. After trip detail ships, that route MUST render trip UI owned by the trips capability (not a planner stub page).

#### Scenario: Itinerary done with trip id

- **WHEN** the stream yields `itinerary_done` with a non-empty `trip_id`
- **THEN** the app navigates to `/trips/{trip_id}` and that route is not a 404

#### Scenario: Itinerary done without trip id

- **WHEN** the stream yields `itinerary_done` without a non-empty `trip_id`
- **THEN** an error panel is shown and the app stays on `/generate`

#### Scenario: Hard reload may drop narrative

- **WHEN** the visitor reloads after `itinerary_done` that had day prose in session cache
- **THEN** missing prose is acceptable; the system MUST NOT fetch a narrative API

#### Scenario: Planner does not load trip HTTP

- **WHEN** generate reaches `itinerary_done` and navigates to `/trips/{trip_id}`
- **THEN** planner modules do not call `GET /api/v1/trips/{id}` — trip detail owns that fetch

### Requirement: Stream error is terminal and not auto-retried

SSE `error`, including `generation_timeout` and `graph_recursion_limit`, MUST show a terminal error panel. The visitor MUST re-submit to generate again. The system MUST NOT auto-retry.

#### Scenario: Generation timeout

- **WHEN** the stream yields `error` with `generation_timeout` or `graph_recursion_limit`
- **THEN** a terminal error panel is shown and no second generate starts until the visitor submits again

### Requirement: Capacity-reached stream error shows try-later copy

When the generate stream yields a terminal `error` whose code is `generation_capacity_reached`, the system MUST show a terminal error panel with clear "try again later" copy (not the raw snake_case code alone, and not a generic "Generation failed" as the only message). When `retry_after_seconds` is present and a positive number, the copy MUST convey that the visitor should wait before trying again (exact wording may format the wait). The system MUST NOT auto-start another generate for this outcome. The visitor MUST only generate again via an explicit submit. The system MUST NOT treat this code as HTTP `rate_limit_exceeded` / 429 cool-down UX. Other SSE error codes (`generation_timeout`, `graph_recursion_limit`, unknown codes) MUST keep their existing terminal behavior.

#### Scenario: Capacity reached with retry window

- **WHEN** the stream yields `error` with `code` `generation_capacity_reached` and a positive `retry_after_seconds`
- **THEN** a terminal error panel shows try-later copy that reflects the wait, and no second generate starts until the visitor submits again

#### Scenario: Capacity reached without inventing HTTP 429 behavior

- **WHEN** the stream yields `error` with `code` `generation_capacity_reached`
- **THEN** the UI does not apply the pre-stream 429 / `rate_limit_exceeded` brief-disable path as the primary handling for this SSE outcome

#### Scenario: Run recovery surfaces the same failure code

- **WHEN** run-tracking recovery ends on a terminal run whose `failure_code` is `generation_capacity_reached`
- **THEN** the visitor sees the same try-later class of copy (not a success navigation) and the client does not auto-start generate

### Requirement: Clarification is a fresh generate not a resume

`clarification_needed` is terminal and MUST NOT be treated as an error toast. The system MUST show the question inline (not a page-blocking modal) and MUST keep the original `raw_input` visible. On answer submit, the system MUST set `raw_input` to the original input, a newline, then the answer, and MUST start a **new** `POST /api/v1/planner/generate` with a new abort controller, a new `Idempotency-Key`, and progress reset to empty. The system MUST NOT call a resume endpoint.

Clarification `data` is not a generated schema. The system MUST parse JSON and prefer a `question` string when present; otherwise it MUST use a conservative string from known keys.

#### Scenario: Clarification shows inline

- **WHEN** the stream yields `clarification_needed`
- **THEN** an inline question is shown, original `raw_input` remains visible, and the event is not presented as a generate failure toast

#### Scenario: Clarification answer starts a new stream

- **WHEN** the visitor submits a clarification answer
- **THEN** a new `POST /api/v1/planner/generate` is sent whose `raw_input` contains the original text, a newline, and the answer, and progress starts from empty

#### Scenario: Clarification answer uses a new Idempotency-Key

- **WHEN** the visitor submits a clarification answer
- **THEN** the new POST uses an `Idempotency-Key` that differs from the prior generate's key

### Requirement: Generate page does not own HTTP

The generate page MUST compose planner UI only. It MUST NOT call the JSON gateway, MUST NOT call `fetch` for generate, and MUST NOT use `EventSource`. Destinations MUST NOT import the planner stream client. Planner MUST NOT import destinations HTTP. Invalidating readiness by key tuple from the planner hook is allowed.

#### Scenario: Generate page does not fetch

- **WHEN** `/generate` renders compose (and later progress or clarification)
- **THEN** the page module does not call the JSON gateway, `fetch`, or `EventSource` directly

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

### Requirement: Compose reads as a calm trip brief

On `/generate` with a destination, the compose surface MUST present `raw_input` as the primary brief control (large prompt), with destination context as a secondary chip or link back to home, days and stay label as visible secondary fields, and `base_lat` / `base_lng` behind advanced disclosure when not already surfaced by the location panel. The surface MUST still submit only generated `PlanRequest` fields, MUST keep invalid/empty compose from posting, and MUST NOT invent chat messages, resume endpoints, or extra body fields. Guest reachability and page barrel mounts MUST still hold.

#### Scenario: Prompt is the primary control

- **WHEN** a guest opens `/generate?destination=` with a non-empty destination id
- **THEN** the large trip-brief prompt is the dominant compose control and the destination id is used without retyping the uuid

#### Scenario: Advanced coordinates remain available

- **WHEN** a visitor opens compose with a destination
- **THEN** they can still supply `base_lat` and `base_lng` after expanding advanced controls (or via the existing location panel path) and those values are included on generate when provided

#### Scenario: Empty brief still does not POST

- **WHEN** the visitor submits compose with empty or whitespace-only `raw_input`
- **THEN** a visible field error is shown and the network has no `POST /api/v1/planner/generate`

### Requirement: Progress and clarification stay designed beats under the brief ritual

While streaming, progress MUST remain a single replaceable typewriter status line with product language as already specified. Clarification MUST remain an inline designed Q&A card that starts a fresh generate with original input, newline, and answer — not a page-blocking modal and not a resume. Cancel/unmount MUST still abort the underlying fetch. The system MUST NOT replace progress with a stepper checklist or raw tool log as the primary UI.

#### Scenario: Streaming still shows one status phrase

- **WHEN** generate is streaming and progress events arrive
- **THEN** the visitor sees one active status phrase at a time and not a stepper or multi-line tool log as the primary progress UI

#### Scenario: Clarification remains a fresh generate

- **WHEN** the stream yields `clarification_needed` and the visitor submits an answer
- **THEN** a new `POST /api/v1/planner/generate` is sent whose `raw_input` contains the original text, a newline, and the answer
