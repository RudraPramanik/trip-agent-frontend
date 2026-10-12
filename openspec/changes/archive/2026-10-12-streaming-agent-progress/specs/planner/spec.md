## MODIFIED Requirements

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
