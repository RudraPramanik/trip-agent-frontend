## ADDED Requirements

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
