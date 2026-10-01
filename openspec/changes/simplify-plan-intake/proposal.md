## Why

Home and compose still show the machinery of planning: the resolve list stays after a pick, readiness prints tier and index scores, and compose shows a destination UUID plus optional coordinates. Guests only need to lock a place, load its catalog when it is short, and describe the trip.

## What Changes

- After a home search hit is chosen, replace the typeable field with a selected-place chip and a clear control. Unmount the other resolve rows. Clearing the chip restores a typeable search and drops the destination from the URL.
- Keep hub and ambiguous lists until the visitor picks one city. Do not collapse a country or region query into a chip on its own.
- On home, hide readiness metrics (tier, score, enriched percent, indexed percent, and tier warning copy). Keep the existing readiness fetch and the planner place floor. Below the floor, offer one **Get places for this trip** action that still calls prepare and polls quietly. At or above the floor, offer **Generate trip** immediately, including when the catalog was already full. Failures (not found, rate limit, network, timeout, still short) stay visible.
- On compose, stop showing the destination UUID and remove the advanced base latitude/longitude controls. Keep sending `destination_id`, and send `base_lat` / `base_lng` unset. Days and Stay stay. Show a human place label when selection carried one.
- Leave Explore’s search typeable. **Change place** must not open a locked chip.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `destinations`: Home selection becomes a chip that unmounts other hits; the readiness surface becomes a quiet place-count gate instead of a metrics card.
- `product-ui`: Home intake and compose layout match that quieter flow, and base coordinates are no longer a visitor control.
- `planner`: Compose still posts `PlanRequest`, hides the destination id, and no longer collects `base_lat` / `base_lng`.

## Impact

- Frontend only: `features/destinations` (search, resolve results, readiness card), `features/planner/compose-form.tsx`, home hero copy, and the generate page query for a display label.
- No new endpoints, DTO fields, or env vars. Prepare, readiness, and generate stay on the current contracts.
- Explore destination search behavior stays as it is. A display label is a frontend URL value only, not stored in a client global store and not sent as a new API field.
