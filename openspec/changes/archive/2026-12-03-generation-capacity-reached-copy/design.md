## Context

See proposal.md — Why. Contract: `guideagent/docs/FE_guide.md` §16 — payload `{ code, retry_after_seconds, run_id? }`; expected outcome; no auto-retry before `retry_after_seconds`. Today `parseStreamError` prefers `message`, else raw `code`. Compose sets `streamError` from that string. Run recovery already synthesizes a terminal error using `failure_code` when present (`features/planner/run-tracking.ts`).

## Goals / Non-Goals

**Goals:**
- Dedicated try-later copy for `generation_capacity_reached`
- Shared parsing so SSE and run-recovery stay consistent
- Docs list the code beside other SSE terminals

**Non-Goals:**
- Countdown timers or forced submit disable until the clock expires (optional later; minimum is copy + no auto-retry)
- Backend or parent vault edits in this change
- New packages

## Decisions

1. **Extend stream-error parsing, not a parallel toast stack**  
   Keep the existing terminal panel in `compose-form.tsx`. Teach parsing (or a small pure helper next to `parseStreamError`) to recognize `generation_capacity_reached` and return human copy, including wait guidance from `retry_after_seconds` when valid.  
   *Alternative:* only change compose-form — rejected; run recovery also needs the same mapping.

2. **Format wait as coarse human text**  
   e.g. "about N minutes" / "later today" derived from whole seconds — no live countdown required for this change. Invalid/missing `retry_after_seconds` → try-later copy without a precise wait.  
   *Alternative:* show exact seconds — noisier and UTC-midnight oriented; coarse text is enough.

3. **Do not reuse 429 cool-down disable**  
   Cap refusal is SSE-terminal after stream start; 429 path is pre-stream HTTP. Keep them separate so agents and UX do not conflate limiter vs spend cap.

4. **Unit-test the pure mapper**  
   Prefer a small pure function tested without Playwright; compose wiring stays thin.

## Risks / Trade-offs

- [Cap off in most envs] → Hard to browser-prove live; rely on unit tests + optional SSE fixture.  
- [Overlong retry_after_seconds near day boundary] → Cap display to a sane phrase ("later today") if hours are large.  
- [Parent symptoms applied without FE] → Agents still get routing; users keep generic copy until this PR lands — apply FE soon after vault.

## Migration Plan

Ship FE PR independently of enabling `DAILY_SPEND_CAP_ENABLED`. Rollback = revert FE commit; API behavior unchanged.
