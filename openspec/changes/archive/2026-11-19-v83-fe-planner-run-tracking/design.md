## Context

See `proposal.md` for why. Today `lib/sse/planner.ts` POSTs generate without `Idempotency-Key`; `use-planner-generate.ts` treats AbortError as idle reset and network failures as errors, with no run GET. Backend (`guideagent`) already: resolves optional header when `RUN_TRACKING_ENABLED`; stamps `run_id` on SSE frames; on client disconnect cancels the task and finishes the run as `CANCELLED` / `client_disconnect`; serves `GET /api/v1/planner/runs/{run_id}` as `PlannerRunOut`. Location / canonical / stays / media FE siblings are already archived — out of this design.

## Goals / Non-Goals

**Goals:**
- Wire FE to the existing run-tracking contract with flag-off degradation.
- Make unexpected disconnect recoverable to a terminal outcome when `run_id` was observed.
- Keep intentional abort = abort fetch only (server cancel), no fake cancel API.
- Document a companion BE PR only for OpenAPI header annotation and/or drill-log evidence text if apply finds them missing.

**Non-Goals:**
- Enabling `RUN_TRACKING_ENABLED` in defaults or prod.
- Resuming a cancelled LangGraph run or continuing SSE after disconnect.
- Changing generate body, SSE event names, or trip navigation rules beyond using run `trip_id`.
- Broader FE/BE parity work for other slices.

## Decisions

1. **Always send a client key; never rely on server fallback for intentional submits**  
   Backend falls back to a session digest when the header is missing/invalid. FE still always sends a UUID-like key (≤128) so double-click / retry semantics are client-controlled and clarification can force a new key.  
   *Alternatives:* omit header when flag unknown → rejected (FE cannot know the flag; empty header collapses distinct submits into the digest).

2. **New key per intentional submit (compose, clarification, explicit retry)**  
   Matches "fresh generate" for clarification and avoids pinning a failed/cancelled run forever. Same key is only for true transport retry of the *same* intentional submit (e.g. user hits submit once; we do not auto-retry).  
   *Alternatives:* reuse key across clarification → rejected (would collide with prior terminal clarification run).

3. **Reconnect = poll run status, not reopen SSE**  
   Server cancels on disconnect; there is no resume stream. After unexpected drop with `run_id`, poll GET until terminal or budget exhausted; map `trip_id` → navigate, else show `failure_code`.  
   *Alternatives:* re-POST same key immediately → may get `run_in_progress` or replay; polling is the honest post-disconnect path and matches Slice 8 drill intent.

4. **Intentional abort never polls**  
   Cancel / unmount abort means the visitor left; BE will mark `CANCELLED`. Polling would surprise with a cancelled panel after navigate-away.  
   *Alternatives:* always poll → rejected for UX and for matching "abort stops billing."

5. **Bounded poll budget (design default)**  
   Cap attempts and total wall time (e.g. ~30–45s, exponential-ish backoff, AbortSignal). Exhaustion → typed error, no auto-generate. Exact numbers live in code constants, not inventing a new settings env on FE.

6. **HTTP module placement**  
   `GET /runs/{id}` goes in `lib/api/planner.ts` (or `lib/api/planner-runs.ts`) through the shared JSON client with credentials + signal. SSE stays in `lib/sse/planner.ts` (must not use the JSON envelope client for generate). Hook owns key lifecycle + recovery orchestration.

7. **Companion BE PR trigger**  
   Apply opens a `guideagent` change only if: (a) OpenAPI generate operation lacks `Idempotency-Key` parameter (breaks typed header docs / future gen:types clarity), or (b) drill log needs a concrete FE procedure for SSE disconnect → GET run → observe `CANCELLED`/`client_disconnect` or completed `trip_id`. No new endpoints, no flag default change.

## Risks / Trade-offs

- **[Risk] Disconnect always cancels — "reconnect" cannot finish a still-running generate** → Mitigation: product copy and drill log state that abort/disconnect stops work; recovery only reads terminal outcome; successful race (terminal before disconnect handler) may still yield `trip_id` via GET.
- **[Risk] Polling while flag off / unknown run** → Mitigation: poll only when `run_id` was on the wire; 404 ends recovery.
- **[Risk] Double navigation if both late SSE frame and poll succeed** → Mitigation: single completion latch in the hook (first terminal wins).
- **[Risk] Guest session mismatch on GET run (403)** → Mitigation: reuse existing ownership/session error mapping patterns from trips; do not invent a new auth stack.
- **[Trade-off] Always sending Idempotency-Key slightly widens the request surface when flag is off** → Accepted; header is ignored server-side and unlocks seamless flag-on.

## Migration Plan

1. Ship FE PR with flag-off tests green (no poll without `run_id`).
2. Optional BE companion PR for OpenAPI + drill-log text.
3. Operators may enable `RUN_TRACKING_ENABLED` later under Slice 8 stage gates — **not** this change.
4. Rollback: revert FE PR; generate remains abortable SSE without keys (server digest fallback if flag already on elsewhere).

## Open Questions

None that block specs or tasks. Poll interval/attempt constants can be chosen at apply time within the bounded-budget rule.
