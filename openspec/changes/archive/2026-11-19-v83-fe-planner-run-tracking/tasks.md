## 1. Contract helpers and API client

- [x] 1.1 Confirm OpenAPI already exposes `GET /api/v1/planner/runs/{run_id}` and `PlannerRunOut` in `types/generated/api.d.ts`. If regenerate is required after a BE OpenAPI header add, run `npm run gen:types` only after that companion lands — do not hand-edit generated types.
- [x] 1.2 Add a pure helper to create an `Idempotency-Key` string (1–128 chars) and a pure parser for optional `run_id` from SSE `data` JSON.
- [x] 1.3 Add `lib/api` GET for `/api/v1/planner/runs/{run_id}` through the shared JSON client with `credentials: "include"` and `AbortSignal`. Map 403/404 via existing error types.
- [x] 1.4 Extend `generatePlanner` to accept and send `Idempotency-Key` on the SSE POST without routing generate through the JSON envelope client.

## 2. Generate hook recovery

- [x] 2.1 Update `usePlannerGenerate` (and clarification submit path) so each intentional start creates a new key, passes it to `generatePlanner`, and retains the first non-empty SSE `run_id`.
- [x] 2.2 On intentional Cancel/unmount abort, keep today's idle reset and do **not** poll run status.
- [x] 2.3 On unexpected stream/network failure with a retained `run_id`, poll run GET with a bounded budget until terminal status or exhaustion; navigate on `trip_id`, else show `failure_code` / typed error; never auto-POST generate.
- [x] 2.4 Handle terminal SSE `error` / `run_in_progress` and idempotent replay `itinerary_done` without auto-retry; ensure a single completion latch so late SSE and poll cannot double-navigate.

## 3. Tests and docs touchpoints

- [x] 3.1 Add unit tests for key minting, `run_id` parse, and recovery decision helpers (intentional abort vs unexpected drop; missing `run_id`; terminal with/without `trip_id`).
- [x] 3.2 Add tests or fixtures covering clarification using a distinct key and generate POST headers including `Idempotency-Key`.
- [x] 3.3 Update FE-facing notes only if a local guide in this repo documents generate headers (do not invent BE flag defaults).

## 4. Companion BE (only if apply finds a gap)

- [x] 4.1 If OpenAPI generate lacks `Idempotency-Key`, open a `guideagent` change/PR to annotate the header (no runtime behavior change) and regenerate FE types after merge.
- [x] 4.2 If Slice 8 drill log still lacks an SSE reconnect procedure, add a `guideagent` drill-log entry that matches observed behavior: abort/disconnect → GET run → `CANCELLED`/`client_disconnect` (or completed `trip_id` if the race finished first). Do not claim resume.
- [x] 4.3 Do **not** flip `RUN_TRACKING_ENABLED` default; record flag-off FE verification in the apply notes.
