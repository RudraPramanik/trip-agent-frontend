## Why

Trip detail paints the map only as a short inline block. On a phone that block sits after the itinerary with no Open map control, and there is no way to extend the map into a larger modal.

## What Changes

- On a narrow viewport, keep the day list first and add Open map, which opens the existing trip map in a sheet/modal.
- On a wide viewport, keep the sticky side map and add Expand, which opens the same map larger in a modal.
- Mount one `TripMap` at a time. Resize the map after the sheet opens.
- Keep list-first collapse when tiles, style, or GeoJSON fail. Do not invent coordinates.
- Parent vault sibling: `trip-map-open-modal` — not edited in this repo.

### Non-goals

- Changing GeoJSON, routing, or map style providers
- Reopening a map that collapsed because tiles, style, or GeoJSON failed
- New packages, env vars, or HTTP clients

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `trips`: Narrow trip detail MUST offer Open map into a sheet/modal; wide trip detail MUST keep the side map and offer Expand into a larger modal; list-first failure collapse and never-invent-coordinates MUST still hold.
- `product-ui`: A phone trip page MUST keep the day list reachable and MUST let the visitor open the map from that list-first layout.

## Impact

- `features/trips/trip-page.tsx`, `features/trips/trip-map.tsx`, existing `components/ui/sheet.tsx`
- `docs/feature_ui.md` mobile map line
- `openspec/specs/trips/spec.md` and `openspec/specs/product-ui/spec.md` via these deltas
- Parent vault: `docs/context/symptoms.md` row from `trip-map-open-modal`
