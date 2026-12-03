## 1. Config & docs

- [x] 1.1 Add `getMapSatelliteStyleUrl()` in `lib/config.ts` (mirror `getMapStyleUrl`: trim, strip trailing slash, undefined if empty)
- [x] 1.2 Document `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` in `.env.example` (commented example MapTiler hybrid/satellite URL pattern)
- [x] 1.3 Note street vs satellite env + toggle behavior in `docs/app/system.md` and `docs/frontendGuide.md` (basemap ≠ GeoJSON routes; no Google Maps JS)

## 2. Trip map re-layer + toggle

- [x] 2.1 Extract a shared helper in `features/trips/trip-map.tsx` that adds `trip-geojson` source + casing/line/point layers and applies selection paint (used on initial `load` and after style change)
- [x] 2.2 Keep latest `geojson` (and selection) in refs so re-layer never closes over stale data; guard against overlapping `setStyle` with a generation token or disabled control
- [x] 2.3 Implement street ↔ satellite/hybrid switch via MapLibre `setStyle`, wait for style ready, then call the shared re-layer helper; on style load failure use existing list-first collapse
- [x] 2.4 Render a basemap toggle control inside `TripMap` only when `getMapSatelliteStyleUrl()` is defined; default mode street each mount

## 3. Verify

- [x] 3.1 With satellite env unset: trip map behaves as today; no toggle; no runtime errors
- [x] 3.2 With satellite env set (MapTiler hybrid or satellite): toggle street → satellite → street; Points and LineStrings remain; day list usable if style URL is broken
- [x] 3.3 Confirm route contrast still readable on hybrid (white casing + rose stroke); note follow-up only if pure satellite fails QA
