## 1. Trip detail — editorial guidebook

- [x] 1.1 Refactor `features/trips/trip-detail.tsx` day rendering into chapter-style headings (day number + Option A title when present) with clearer hierarchy; keep stops from `TripOut.places` order
- [x] 1.2 Keep fixed stop media slots + narrative markdown; tune spacing/rhythm so photo → identity → times → prose reads as a guidebook beat without layout shift
- [x] 1.3 Demote non-owner edit chrome visually (guests/non-owners stay hidden/disabled per existing gates); keep claim/delete and owner day-edit/add-stop contracts
- [x] 1.4 Add short `motion-safe` selection reinforcement between list row and map marker; no new animation packages; respect `prefers-reduced-motion`
- [x] 1.5 Smoke: accessible trip wide + ~375px; map collapse still leaves itinerary; guest 403 still has no login CTA; Eat/stay/media honesty unchanged

## 2. Home — plan stage atmosphere

- [x] 2.1 Strengthen first-viewport composition in `app/page.tsx` / destinations stage (brand hero-level, one headline, one support line, search primary) without multi-promo clutter
- [x] 2.2 Refine stage atmosphere (tokens/CSS only); any imagery MUST NOT claim a specific destination photo unless an existing credited media contract supplies it
- [x] 2.3 Keep readiness `variant="stage"` next-action (Prepare / Generate link only); no planner POST from home; resolve debounce/HITL/429/404 unchanged
- [x] 2.4 Smoke: guest `/` search → `?destination=` → Prepare/Generate contracts from feature_ui preservation matrix

## 3. Generate — calm brief ritual

- [x] 3.1 Restyle compose so `raw_input` is the dominant brief control; destination chip/link secondary; days/stay visible; `base_lat`/`base_lng` advanced (or location panel path)
- [x] 3.2 Keep progress as single typewriter status + clarification as inline fresh-POST card; no stepper/tool log as primary UI
- [x] 3.3 Smoke: empty raw_input no POST; cancel/unmount aborts fetch; 409 gate; clarification new Idempotency-Key; `itinerary_done` → `/trips/{id}`

## 4. Docs and close-out

- [x] 4.1 Update `docs/feature_ui.md` polish notes for guidebook v2 (trip → home → generate); do not weaken wire rules
- [x] 4.2 Update `docs/app/system.md` UI shell / trip detail / compose bullets to match shipped polish
- [x] 4.3 Final Playwright MCP pass across Home → Generate → Trip detail (guest + owner paths as available); no new test packages
