## 1. Phrase bank and typewriter helper

- [x] 1.1 Add a curated SSE-event → product phrase map under `features/planner/` (start/idle, preferences, phase, tools, validation; no raw tool/phase ids as primary copy)
- [x] 1.2 Add a small word-by-word reveal helper (interruptible on phrase change; respect `prefers-reduced-motion` by showing the full phrase immediately)

## 2. Progress panel UI

- [x] 2.1 Rewrite `progress-panel.tsx` to a single streaming status line (remove stepper grid and multi-line event list as primary UI)
- [x] 2.2 Drive the active phrase from `progressEvents` + `isStreaming`; coalesce consecutive same-bank events; replace (do not accumulate) on bank key change
- [x] 2.3 Keep `aria-live="polite"` / `aria-busy` while streaming; announce completed phrase / stage changes rather than every word tick
- [x] 2.4 Confirm cancel abort and clarification fresh-generate still reset progress (empty / starting phrase) via existing compose hook wiring—no SSE client changes

## 3. Docs and verify

- [x] 3.1 Update FE docs that still describe generate progress as a stepper/event list (`docs/app/system.md` and/or `docs/frontendGuide.md` progress notes) to the single streaming status
- [x] 3.2 Manually verify: streaming typewriter on generate; cache hit without tools; cancel abort; clarification answer resets status; terminal error / itinerary navigation unchanged
