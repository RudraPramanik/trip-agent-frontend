## MODIFIED Requirements

### Requirement: Progress may omit tool events

While streaming, the system MUST surface progress when `preferences_done`, `phase_changed`, `tool_*`, or `validation_done` events are present. Progress MUST be presented as a visitor-facing journey stepper (or equivalent) using product language. Visitor-facing progress copy MUST NOT expose raw tool names, internal phase identifiers, or developer log dumps as the primary UI. A cache hit that omits `tool_*` events MUST NOT be treated as an error; progress MAY jump toward done. Cancel MUST still abort the underlying fetch.

#### Scenario: Cache hit without tool events

- **WHEN** the stream reaches a terminal without `tool_*` events
- **THEN** the UI does not show a tool-missing error and MAY jump toward done

#### Scenario: Progress uses product language

- **WHEN** generate is streaming and progress events arrive
- **THEN** the visitor sees journey-oriented progress labels and does not see raw tool names as the primary progress copy

## ADDED Requirements

### Requirement: Compose presents as a professional trip brief

On `/generate` with a destination, compose MUST present destination context (display-only place label when available, never the destination UUID as visible copy), a large trip-description prompt as the primary field, optional days and stay, and a primary generate action. Host-mismatch warning MAY remain when hosts differ, but its copy MUST stay actionable and MUST NOT dominate the brief. Clarification MUST remain an inline Q&A card that starts a fresh generate. The generate page module MUST still mount the planner barrel only and MUST NOT own HTTP.

#### Scenario: Brief shows place context without UUID

- **WHEN** a visitor opens `/generate?destination=` with an optional place label
- **THEN** the compose brief shows place context without displaying the destination UUID, and the trip prompt is the primary field

#### Scenario: Generate page still does not own HTTP

- **WHEN** `/generate` renders compose, progress, or clarification
- **THEN** the page module does not call the JSON gateway, `fetch`, or Query hooks directly
