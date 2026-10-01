## 1. Brand tokens and shell

- [ ] 1.1 Update `app/globals.css` travel tokens toward a cooler professional light-first palette (deeper teal/ink, less warm amber paper); keep destructive/warning amber for errors and sparse states only
- [ ] 1.2 Confirm typography lockup in `app/layout.tsx` (body + one display heading family only) and apply heading classes consistently on Plan / Compose / Trip titles
- [ ] 1.3 Restyle `features/auth/session-header.tsx` so Wandr brand is the primary shell signal; quiet guest/user chip and Login/Logout without changing fetch-free or Search/Explore/Trips link contracts
- [ ] 1.4 Smoke: guest header shows brand, Search, Explore, Trips, Guest, Login; Search does not call destinations HTTP

## 2. Home plan stage

- [ ] 2.1 Rebuild home layout in `app/page.tsx` as a full-bleed plan stage (atmospheric plane + brand presence + floating search) instead of a narrow teal marketing card stack
- [ ] 2.2 Keep `DestinationSearch` chip + clear and resolve unmount behavior; present search as the stage primary control before selection
- [ ] 2.3 Restyle `ReadinessCard` into a single next-action surface inside the stage (**Get places for this trip** / **Generate trip**) with one non-metric wait line; no UUID, tier, score, or percent UI
- [ ] 2.4 Prove contracts: resolve debounce ≥2 chars, select → `?destination=` (+ optional `?place=`), prepare POST omit body, generate Link only (no planner POST), 375px usable without horizontal scroll

## 3. Compose brief and generate progress

- [ ] 3.1 Restyle `app/generate/page.tsx` + `features/planner/compose-form.tsx` as a professional trip brief (destination context label, large prompt, optional days/stay, primary Generate); never show destination UUID; keep `base_lat`/`base_lng` unset
- [ ] 3.2 Soften host-mismatch warning styling/copy so it stays actionable but does not dominate the brief
- [ ] 3.3 Update `features/planner/progress-panel.tsx` visitor-facing labels to journey language mapped to existing SSE events; no raw tool names as primary copy; keep cancel abort and cache-hit-without-tools behavior
- [ ] 3.4 Prove contracts: empty raw_input no POST; SSE POST + AbortController; 409 gate; clarification fresh POST; `itinerary_done` navigates only with `trip_id`

## 4. Trip artifact payoff

- [ ] 4.1 Restyle `features/trips/trips-list.tsx` cards with shared professional tokens; do not invent destination names or titles missing from `TripOut`
- [ ] 4.2 Restyle `features/trips/trip-detail.tsx` (and related itinerary chrome) to match Plan/Compose visual system while preserving wide split / narrow list-first map rules
- [ ] 4.3 Prove: guest `/trips` login CTA; 403 guest vs owner copy distinct; map failure keeps day list; markdown narrative only

## 5. Continuity and docs

- [ ] 5.1 Optional light Explore shell/token inheritance so `/explore` does not look like a different product; do not change feed/GPS/preview contracts
- [ ] 5.2 Update `docs/app/system.md` snapshot for stage/brief presentation notes (no invented endpoints)
- [ ] 5.3 Final smoke matrix: Plan → Get places → Generate trip → Compose → trip detail on desktop and ~375px keyboard path for primary CTAs
