## MODIFIED Requirements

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
