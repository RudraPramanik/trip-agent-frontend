## Why

Trip GeoJSON already includes road LineStrings (hybrid backend), but the MapLibre overlay uses a thin blue line (`#2563eb`, width 3) that blends into MapTiler streets-v2 road colors. Users see a real basemap yet cannot tell the itinerary route from normal streets. Playwright confirmed LineStrings are present and colocated with stops — this is a paint/visibility gap, not missing geometry.

## What Changes

- Restyle trip map route overlay for **high contrast**: wider stroke + light casing (halo) under the route line so it reads on MapTiler (and demotiles).
- Keep a single Tier A style (not day-colored Layla polish) unless already trivial.
- Optionally bump stop marker contrast slightly so markers stay readable on busy streets.
- Document the paint contract in trip/map docs.

### Non-goals

- Backend/OSRM/hybrid routing changes
- Client-invented crow-flies or new GeoJSON fields
- Day-colored multi-route palette, numbered badges, or animation
- New map SDKs or new `NEXT_PUBLIC_*` keys
- Changing list-first / collapse-on-tile-failure behavior

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `trips`: Visible day-route overlay styling when LineStrings are present (contrast/casing); still server-sourced only

## Impact

- **Code:** `features/trips/trip-map.tsx` (line layers paint; optional point paint tweak)
- **Docs:** `docs/app/system.md` (and brief note in frontendGuide/feature_ui if map paint is mentioned)
- **Sibling:** Builds on `trip-route-polyline-map` / BE `hybrid-routing-trip-polylines` — no API change
- **Work type:** FE-only
