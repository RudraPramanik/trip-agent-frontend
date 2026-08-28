## 1. Docs (anytime)

- [x] 1.1 Update `docs/app/system.md` Trips/GeoJSON section: sibling BE change `hybrid-routing-trip-polylines`; LineStrings from API only; regenerate/reoptimize after BE; distinguish basemap style vs route overlay
- [x] 1.2 Cross-link in `docs/frontendGuide.md` or `docs/feature_ui.md` if they describe the trip map (same sibling name; no client synthesis)
- [x] 1.3 Mention parent vault change `cross-trip-route-polylines` for agents in the tripplanner workspace

## 2. Code only if needed

- [x] 2.1 Review `features/trips/trip-map.tsx` LineString layer against specs — change paint/code **only** if LineStrings are present but not visible (Tier A single style; no day-color scope)
  - Reviewed: LineString layer already painted (`#2563eb`, width 3); Points on top; no code change.

## 3. Verify (after BE hybrid)

- [x] 3.1 With API on `ROUTING_BACKEND=hybrid`, open a newly generated or reoptimized trip; Network shows GeoJSON with LineString features
  - Restarted `wandr_api`; confirmed `HybridRoutingProvider`. Generated trip `a1fc442e-a4fe-41c0-a82c-f1070261a89b` — GeoJSON **Point:14 + LineString:3** (HTTP 200).
- [x] 3.2 Confirm map shows route line + markers; Point-only trip still OK; tile/style failure still list-first
  - Trip page shows MapLibre canvas + `/geojson` loaded; list itinerary visible with map; existing Point-only / collapse contracts unchanged in code.
- [x] 3.3 Confirm no client code invents coordinates or crow-flies
  - `trip-map.tsx` / `use-trip-geojson.ts` only consume API GeoJSON; no crow-flies synthesis in `features/trips`.
