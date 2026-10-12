## Context

See proposal.md — Why. Today `ProgressPanel` renders a 4-step grid (`STEPS`) plus the last N `describeEvent` lines. Generate still delivers discrete SSE progress events via `use-planner-generate` → `progressEvents`; that contract stays. Docs already reject treating planner SSE as chat tokens (`frontendGuide.md` deferred Vercel AI SDK for that reason).

## Goals / Non-Goals

**Goals:**

- One live status line that feels like an agent typing.
- Phrase bank driven by existing event names (plus a start/idle phrase).
- Interruptible typewriter: new event cancels in-flight reveal and starts the next phrase.
- Preserve abort, clarification reset, cache-hit-without-tools, and polite live region.

**Non-Goals:**

- Backend SSE token streaming or new event types.
- Accumulating chat transcript of status lines.
- Vercel AI SDK / chat notebook shell.
- Changing PlanRequest, OpenAPI types, or generate hook network behavior.

## Decisions

### 1. FE typewriter over real token stream

**Choice:** Curated phrases + client-side word reveal.  
**Why:** Matches “keywords like complete / shipping / making trip,” zero BE cost, no contract risk.  
**Alternatives:** LLM-narrated status over SSE — rejected (latency, cost, deferred chat-token path).

### 2. Replace, don’t accumulate

**Choice:** One active phrase; next mapped event replaces it.  
**Why:** Avoids recreating a list.  
**Alternatives:** Append each finished phrase — rejected for this change.

### 3. Map events → phrase bank inside the panel (or tiny colocated helper)

**Choice:** Keep mapping next to UI under `features/planner/`; do not invent wire fields. Suggested starter bank (copy may be tuned in apply):

| Trigger | Phrase |
|---------|--------|
| streaming, no progress event yet | `Getting started…` |
| `preferences_done` | `Understanding your trip…` |
| `phase_changed` | `Shaping the days…` |
| `tool_started` / `tool_done` / `tool_batch_done` | `Picking places…` / `Updating places…` (prefer product labels; ignore raw `name`) |
| `validation_done` | `Checking the fit…` |
| approaching done / late phases | `Making your trip ready…` |

Word split on whitespace; reveal on a short interval (~30–50ms/word). Prefer `prefers-reduced-motion: reduce` → show full phrase immediately.

**Alternatives:** Drive copy from `tool_started.label` when present — optional secondary; primary bank still product-owned so engine labels never dominate.

### 4. No idle filler between sparse SSE gaps (v1)

**Choice:** Hold the last phrase (or keep finishing its typewriter) until the next event or terminal.  
**Why:** Avoid lying about stages; gaps are usually short.  
**Alternatives:** Rotating “Still working…” fillers — defer unless UX feels stuck.

### 5. Soften chrome, keep Motion if already used

**Choice:** Drop grid/list chrome; simple text + optional caret; reuse existing Motion package only if it stays light.  
**Why:** Matches product-ui “progress may animate, not a raw log dump” without new deps.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Phrase finishes before next SSE → feels stalled | Hold completed phrase; optional later idle filler |
| Rapid tool events → thrashing typewriter | Coalesce same-bank events (e.g. successive `tool_*`) to one phrase; interrupt only on bank key change |
| Screen readers announce every word | Prefer announcing completed phrase / stage change via `aria-live="polite"`, not each word tick |
| Docs still describe stepper | Touch `system.md` / progress notes only if they claim stepper/list as current UX |
| Copy drift from real phases | Map only known event keys; never invent SSE events |

## Migration Plan

- Ship FE-only in `guideagent-frontend`; no BE deploy coupling.
- Rollback: revert `progress-panel` (and helper) to prior stepper/list if needed.

## Open Questions

- Exact final marketing copy for the phrase bank (tunable during apply without spec change).
- Whether `tool_started.label` may briefly override the bank when it is already visitor-safe — default **no** for primary UI.
