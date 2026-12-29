## 1. Map open and expand

- [x] 1.1 In `features/trips/trip-page.tsx`, keep the day list first on a narrow viewport and add Open map, which opens `TripMap` in the existing Sheet. Keep the sticky side map on a wide viewport and add Expand, which opens the same map larger in that Sheet. Mount one `TripMap` at a time. Hide Open map and Expand when the map is collapsed or unavailable.
- [x] 1.2 In `features/trips/trip-map.tsx`, resize the MapLibre map when its container size changes so the sheet/modal map fills the larger box. Keep GeoJSON painting and collapse-on-failure unchanged.

## 2. Docs and verify

- [x] 2.1 Update `docs/feature_ui.md` so mobile trip detail says itinerary first, Open map sheet/modal, and wide Expand. Keep the list-first failure line.
- [x] 2.2 Verify a ~375px trip page keeps the day list first and Open map opens the map in a sheet/modal; verify a wide trip page keeps the side map and Expand opens it larger; verify tile/style/GeoJSON failure still leaves the day list usable.
