## ADDED Requirements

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
