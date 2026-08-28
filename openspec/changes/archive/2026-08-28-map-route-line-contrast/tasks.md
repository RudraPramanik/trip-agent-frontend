## 1. Paint

- [x] 1.1 In `features/trips/trip-map.tsx`, add a casing line layer under the route (wider, light stroke) and restyle the primary LineString layer to a thicker, high-contrast color (not thin MapTiler-road blue)
- [x] 1.2 Ensure Point circle layer remains above both line layers; optional small marker contrast tweak
- [x] 1.3 Keep filters on `geometry-type`; do not invent coordinates or change GeoJSON fetching

## 2. Docs

- [x] 2.1 Note in `docs/app/system.md` that route overlay uses casing + contrast stroke for street basemaps
- [x] 2.2 Brief cross-link in `docs/frontendGuide.md` or `docs/feature_ui.md` if map paint is described

## 3. Verify

- [x] 3.1 Hard-refresh a trip whose `/geojson` has LineStrings (MapTiler style set): route visibly distinct from basemap roads; markers on top
  - Code: thin white casing + rose stroke (zoom-scaled; not thick terracotta — that filled the map as a solid orange box). Playwright generate → GeoJSON LineStrings + Points; map mounts. Hard-refresh Chrome to confirm MapTiler streets remain visible under routes.
- [x] 3.2 Confirm Point-only trip still markers-only; tile/style failure still list-first
  - Filters unchanged; no crow-flies; collapse-on-error path unchanged.
