## Why

When the API spend cap refuses a fresh generate, the stream ends with terminal SSE `error` code `generation_capacity_reached` and `retry_after_seconds` (`guideagent/docs/FE_guide.md` §16). Compose currently runs that payload through `parseStreamError`, which shows the raw code or a generic "Generation failed" string and does not treat the outcome as an expected wait. Ops must not enable the cap until visitors get clear "try again later" copy with no auto-retry before the retry window.

## What Changes

- Map SSE (and run-recovery `failure_code` when present) `generation_capacity_reached` to dedicated user-facing copy: expected capacity limit, try again later; prefer showing wait guidance from `retry_after_seconds` when present.
- Keep the outcome terminal: MUST NOT auto-retry generate before `retry_after_seconds` (and MUST NOT auto-retry at all without explicit user submit, matching existing planner rules).
- Document the code in FE planner docs (`docs/frontendGuide.md` / `docs/app/system.md` as appropriate).
- Parent vault sibling: `generation-capacity-reached-boundary` (symptoms only) — not edited in this repo.

### Non-goals

- Enabling the backend cap or changing API payload shape
- New FE env vars, packages, or HTTP clients
- Conflating this with HTTP 429 / `rate_limit_exceeded`
- Changing success / clarification / timeout paths except additive branching for this code

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `planner`: Terminal SSE `error` handling MUST special-case `generation_capacity_reached` with try-later copy and no auto-retry before `retry_after_seconds`

## Impact

- `lib/sse/planner.ts` (`parseStreamError` or a small helper), `features/planner/compose-form.tsx` (and run-recovery error display if it surfaces `failure_code` the same way)
- `openspec/specs/planner/spec.md` (via this delta)
- Docs: `docs/frontendGuide.md` SSE error table; brief note in `docs/app/system.md` if the failure-boundary table lists stream codes
- Contract source: sibling API `docs/FE_guide.md` §16 — regenerate types only if OpenAPI gained fields (not required for SSE JSON frames)
