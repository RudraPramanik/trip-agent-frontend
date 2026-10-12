## Why

While generate runs, progress is shown as a fixed stepper grid plus a scrolling event list. Visitors experience that as a checklist dump, not as an agent “working.” We want a single live status line that streams curated product phrases word-by-word (ChatGPT-style), mapped from existing SSE stages—without changing the planner API.

## What Changes

- Replace the generate progress **stepper + event list** with a **single streaming status** surface (one active phrase at a time).
- Map existing progress SSE events (`preferences_done`, `phase_changed`, `tool_*`, `validation_done`, idle/start) to a curated keyword/phrase bank; reveal each phrase **word by word**, then **replace** (not accumulate) when the next stage arrives.
- Keep abort, clarification, cache-hit-without-tools, and `aria-live` behavior; visitor copy stays product language (no raw tool/phase names as primary UI).
- **FE-only.** No OpenAPI, PlanRequest, or SSE contract changes. No real LLM token stream.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `planner`: While streaming, progress MUST present as a single replaceable typewriter status driven by existing SSE events, not as a journey stepper grid or multi-line event list.

## Impact

- Code: `features/planner/progress-panel.tsx` (primary); optional small typewriter helper colocated under `features/planner/`.
- Unchanged: `lib/sse/planner.ts`, compose/clarification forms, generate hook abort wiring, backend `guideagent`.
- Docs (light): `docs/frontendGuide.md` / `docs/app/system.md` only if they describe the stepper/list as the progress UX.
- Dependencies: none new (prefer CSS/Motion already in use; no Vercel AI SDK).
