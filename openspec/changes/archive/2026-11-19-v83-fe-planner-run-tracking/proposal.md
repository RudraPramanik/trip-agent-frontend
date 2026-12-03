## Why

Backend Slice 1 already supports `Idempotency-Key`, additive SSE `run_id`, and `GET /api/v1/planner/runs/{run_id}` behind `RUN_TRACKING_ENABLED`, but the frontend generate path never sends the header, never reads `run_id`, and never recovers outcome after an unexpected stream drop. That leaves the only real FE↔BE gap for v8.3 generate, blocks the Slice 8 SSE reconnect drill from being exercised end-to-end, and risks double trips when tracking is later turned on without a client key.

## What Changes

- Send a client-generated `Idempotency-Key` (1–128 chars) on every intentional `POST /api/v1/planner/generate` submit, including clarification answers (new key per intentional submit).
- Parse optional `run_id` from SSE `data` when present; ignore absence when tracking is off.
- After an unexpected stream drop (network/read failure, not user Cancel/unmount abort), poll `GET /api/v1/planner/runs/{run_id}` with credentials until a terminal run status or a bounded give-up, then navigate on `trip_id` or show the stored failure.
- Surface `run_in_progress` and idempotent replay terminals (`itinerary_done` with prior `trip_id`, or `error` with stored failure) without auto-retrying a second cold generate.
- Keep AbortController abort as the only cancel signal; do not invent a cancel route or resume stream.
- **Not in scope:** flipping `RUN_TRACKING_ENABLED` (stays default false); location/canonical/stays/media FE work (already shipped); new BE endpoints.
- **Companion BE (only if needed on apply):** OpenAPI annotation for `Idempotency-Key` if missing from the generate operation, plus drill-log procedure text that matches observed cancel-on-disconnect behavior — separate `guideagent` PR, no new runtime APIs.

## Capabilities

### New Capabilities

- `planner-run-tracking`: Client idempotency key, SSE `run_id` capture, and post-disconnect run-status recovery for planner generate.

### Modified Capabilities

- `planner`: Extend generate SSE requirements so every intentional submit carries `Idempotency-Key`, clarification uses a fresh key, and unexpected disconnect recovery is allowed via run GET when `run_id` was seen.

## Impact

- **FE:** `lib/sse/planner.ts`, `lib/api/` planner-runs helper, `features/planner/use-planner-generate.ts` (+ compose/clarification wiring), tests under `features/planner` / `lib/sse`.
- **BE (conditional companion PR):** OpenAPI/`FE_guide` alignment only if generate omits the header in the schema; `docs/v8.2/drill_log.md` SSE reconnect entry when FE can observe `CANCELLED`/`client_disconnect` or a completed `trip_id`.
- **Flags:** `RUN_TRACKING_ENABLED` remains default false; FE must degrade (no `run_id` → no poll) and must not invent behavior when GET returns 404.
- **Out of scope:** EventSource, auto-retry generate, checkpoint/resume of the LangGraph run, enabling any V2 product flags.
