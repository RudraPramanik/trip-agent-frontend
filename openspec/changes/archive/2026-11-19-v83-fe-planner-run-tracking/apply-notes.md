# Apply notes — v83-fe-planner-run-tracking

## Flag posture (task 4.3)

- `RUN_TRACKING_ENABLED` default remains **`false`** in `guideagent/src/config.py`.
- FE always sends `Idempotency-Key`; when the flag is off the API ignores it and SSE frames omit `run_id`, so recovery poll does not run.
- Flag-off FE verification: unit tests cover `shouldRecoverRunAfterFailure` with `runId: null` → no recovery; stream-only path unchanged.

## Companion BE (same session)

- OpenAPI: `POST /generate` now declares optional `Idempotency-Key` header (no runtime change beyond reading the FastAPI `Header` param instead of raw `request.headers`).
- Drill log: SSE reconnect **procedure** documented; status remains pending until observed with flag on.
- FE `npm run gen:types` can be run when the API is up to refresh generated OpenAPI (header annotation). Not required for FE compile — SSE client sets the header by name.
