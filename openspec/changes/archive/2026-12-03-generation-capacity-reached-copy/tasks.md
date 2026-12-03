## 1. Mapper

- [x] 1.1 Add a pure helper (beside or inside `lib/sse/planner.ts`) that maps `generation_capacity_reached` (+ optional `retry_after_seconds`) to try-later user copy; leave other codes on the existing `parseStreamError` path. Invalid/missing retry seconds → try-later without a precise wait.
- [x] 1.2 Wire `parseStreamError` (and any run-recovery path that stringifies `{ code }`) so capacity-reached uses that helper. Confirm compose still shows the terminal panel and does not auto-start generate.
- [x] 1.3 Unit-test the pure mapper: with retry seconds, without retry seconds, and that unrelated codes are unchanged.

## 2. Docs

- [x] 2.1 Add `generation_capacity_reached` to the SSE terminal error table in `docs/frontendGuide.md` (cite try-later, `retry_after_seconds`, no auto-retry; not HTTP 429).
- [x] 2.2 Brief note in `docs/app/system.md` failure-boundary / planner section if stream error codes are listed there.

## 3. Verify

- [x] 3.1 Run the existing planner/SSE unit tests plus the new mapper tests. No new packages; no new `NEXT_PUBLIC_*` env vars.
