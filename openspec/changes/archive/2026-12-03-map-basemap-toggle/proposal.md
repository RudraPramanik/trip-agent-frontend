## Why

Trip maps use a single street basemap (`NEXT_PUBLIC_MAP_STYLE_URL`). Trek and nature itineraries need a satellite (or hybrid) view so terrain and trails are readable. Parent vault `free-media-map-guidebook` already defined this as FE-only Phase 1 (`map-basemap-toggle`); place media and guidebook UI shipped under Slice 9 / area-hero — the basemap toggle is the remaining P1 slice.

## What Changes

- Add optional `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` (MapTiler satellite or hybrid style JSON) alongside the existing street style URL.
- Expose a street ↔ satellite (hybrid) toggle on the trip map when the satellite env is set; hide the toggle when unset.
- On style switch, re-attach trip GeoJSON sources/layers after MapLibre `setStyle` so stops and day routes remain visible without inventing coordinates.
- Keep list-first resilience: style/tile failure collapses or reverts the map; the day list stays usable.
- Document the new env in `.env.example`, `docs/app/system.md`, and `docs/frontendGuide.md`.

### Non-goals (parent parking-lot 2.3–2.10 and related)

- Place media facade / enrich APIs (already via Slice 9 / `destination-area-media`)
- Guidebook hero, stop photo cards, stay block (already shipped)
- Explore-feed photos, PDF/print export, lodging search, Google Places / Google Maps JS
- Outdoor as a third basemap mode (optional follow-up; v1 is street + satellite/hybrid only)
- Any guideagent / backend OpenAPI or env changes

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `trips`: Add basemap street/satellite toggle requirements; preserve GeoJSON re-layer after style change and list-first failure behavior

## Impact

- **Code:** `lib/config.ts`, `features/trips/trip-map.tsx`, trip page chrome that hosts the map; `.env.example`
- **Docs:** `docs/app/system.md`, `docs/frontendGuide.md` (optional brief note in `docs/feature_ui.md`)
- **Env / ops:** Vercel (and local) optional `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL`; existing MapTiler key reuse
- **API:** none — no OpenAPI regen, no BE PR
- **Parent:** aligns with `docs/context/free-media-map-guidebook.md` Phase 1 and `map-basemap-boundary`; does not implement the rest of parent tasks 2.3–2.10
