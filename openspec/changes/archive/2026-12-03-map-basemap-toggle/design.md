## Context

See proposal.md — Why. Today `TripMap` resolves a single style via `getMapStyleUrl()` / `NEXT_PUBLIC_MAP_STYLE_URL`, creates MapLibre once with that style, and attaches GeoJSON on `load`. There is no `setStyle` path. Parent boundary: `docs/context/free-media-map-guidebook.md` Phase 1 and parent OpenSpec `map-basemap-boundary`. List-first and no invented coordinates remain hard FE guardrails (`AGENTS.md`, existing `trips` specs).

## Goals / Non-Goals

**Goals:**

- Two-mode basemap (street default + satellite/hybrid) driven only by `NEXT_PUBLIC_*` env
- Extract or reuse a single “attach trip GeoJSON + paint” path so initial `load` and post-`setStyle` share behavior
- Hide toggle when satellite URL missing; keep production collapse / dev OSM fallback for street URL unchanged
- Document env for local + Vercel operators

**Non-Goals:**

- Outdoor third mode, Google map tiles, BE media, explore photos, PDF (see proposal non-goals)
- Persisting preferred basemap across sessions (nice-to-have; default street each mount is fine for v1)
- Changing route stroke colors for satellite contrast beyond existing casing + rose paint (revisit only if QA shows unreadable overlays)

## Decisions

### 1. Config: parallel getter, not a style map object

- Add `getMapSatelliteStyleUrl()` mirroring `getMapStyleUrl()` (trim, strip trailing slash, undefined if empty).
- **Why:** Matches existing public-config pattern; toggle presence is a simple truthy check.
- **Alternative:** Single `getMapStyles(): { street?; satellite? }` — slightly cleaner API, more churn for one optional URL. Defer unless a third style lands.

### 2. Hybrid URL as the satellite env value

- Operators may set `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` to MapTiler `hybrid` (labels on imagery) or pure `satellite`. Product copy can say “Satellite” either way.
- **Why:** One env, one toggle; hybrid is usually more usable for itinerary reading.
- **Alternative:** Separate hybrid vs satellite envs — overkill for v1.

### 3. `setStyle` + shared re-layer helper

- On toggle: `map.setStyle(url)`, wait for style to be ready (`style.load` / `idle` pattern MapLibre documents), then re-add source `trip-geojson` and line casing / line / point layers with the same filters and paint as today; re-apply selection paint from current Zustand selection refs.
- Hold the latest `geojson` prop in a ref so re-layer does not close over a stale FeatureCollection.
- **Why:** MapLibre clears custom layers on `setStyle`; without re-attach, toggle looks broken.
- **Alternative:** Two stacked map instances — heavier memory and sync pain. Rejected.

### 4. Toggle UI lives inside `TripMap`

- Small control over the map canvas (street | satellite), only when satellite URL configured.
- **Why:** Style ownership and collapse callbacks already live here; avoids prop-drilling through trip page.
- **Alternative:** Parent chrome control — better for design systems later; not needed for v1.

### 5. Failure on switch

- Reuse the existing style-failure collapse heuristic (style/ajax load failures, not every tile 404). Prefer collapse via `onCollapse` over leaving a blank map; day list remains.
- Optional: attempt revert to previous style URL before collapse if cheap; not required if collapse already satisfies list-first.

### 6. Docs only in FE module

- Update `.env.example`, `docs/app/system.md`, `docs/frontendGuide.md`. Parent vault already names this change; no parent OpenSpec edit required for apply.

## Risks / Trade-offs

- **[Risk] Race: toggle twice before first `style.load` finishes** → Disable toggle or ignore in-flight switches until re-layer completes; keep a generation token.
- **[Risk] Stale GeoJSON after trip refetch during style switch** → GeoJSON ref updated on every prop change; re-layer reads ref, not closure.
- **[Risk] Rose route stroke low-contrast on pure satellite** → Keep white casing; QA on hybrid first; paint tweak as follow-up if needed.
- **[Risk] MapTiler quota from satellite tiles** → Toggle-only usage; document monitoring in ops notes briefly in system.md.
- **[Trade-off] No persisted mode** → Simpler; users re-select satellite each visit.

## Migration Plan

1. Ship code with satellite env optional — no toggle in prod until env set (safe default).
2. Set `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` in Vercel (same MapTiler key as streets) when ready.
3. Rollback: unset satellite env (hides toggle) or revert FE deploy; street map behavior unchanged.

## Open Questions

- None blocking: outdoor third mode and persisted preference deferred by design.
