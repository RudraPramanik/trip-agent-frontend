## Why

Trip detail currently dumps internal planner keys and coordinates into the visitor header, and guest claim / My trips still show leftover FRONTEND_URL bounce helper copy. Travelers need guidebook chrome: title and day count, without the debug dump or pass/fail status labels.

## What Changes

- Hide Search focus, Route start coordinates, and the raw preference chip list on trip detail.
- Keep the Itinerary title and day count. Hide trip status labels such as `failed` or `complete` on trip detail and My trips.
- Hide leftover matching-session / FRONTEND_URL helper copy on guest claim and My trips login CTAs. Keep the Login controls.
- Keep `preferences`, `discovery_anchor`, and `search_area` on the wire. Do not invent replacement labels.
- Parent vault sibling: `hide-trip-debug-fields` — not edited in this repo.

### Non-goals

- Fixing a failed itinerary or correcting Route start coordinates
- Changing generate, routing, GeoJSON, or OpenAPI
- Hiding `/dev/ui` helper copy
- New packages, env vars, or HTTP clients

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `trips`: Trip detail MUST hide Search focus, Route start, raw preference chips, and trip status labels; MUST keep title and day count; MUST keep “do not draw search area / do not invent coordinates”; guest claim and My trips login CTAs MUST NOT show leftover FRONTEND_URL bounce helper copy.
- `product-ui`: Authenticated My trips cards MUST NOT show trip status labels such as `failed` or `complete`.
- `session-shell`: Product login CTAs, including My trips, MUST NOT show helper text that OAuth success leaves the user on the API host JSON page.

## Impact

- `features/trips/trip-detail.tsx`, `features/trips/trip-location-summary.ts`, `features/trips/claim-trip-button.tsx`, `features/trips/trips-list.tsx`
- `docs/feature_ui.md` trip-header line
- `openspec/specs/trips/spec.md`, `openspec/specs/product-ui/spec.md`, and `openspec/specs/session-shell/spec.md` via these deltas
- Parent vault: `docs/context/symptoms.md` row from `hide-trip-debug-fields`
