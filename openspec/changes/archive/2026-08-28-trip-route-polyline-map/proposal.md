## Why

The trip map already paints GeoJSON LineStrings when present, but agents working only in this frontend repo may not know that empty routes are a **sibling backend** gap (`hybrid-routing-trip-polylines`), or may be tempted to invent client-side crow-flies. This change locks FE awareness, docs, and verification so MapLibre stays server-sourced when the API starts emitting day routes.

## What Changes

- Document the cross-repo dependency: road polylines come from `GET /trips/{id}/geojson` LineStrings after guideagent hybrid/OSRM geometry; never synthesize from stop lat/lng.
- Update `docs/app/system.md` (and related FE docs as needed) with sibling OpenSpec change names and operator note (regenerate/reoptimize after BE ships).
- Browser/manual verification checklist once BE hybrid is available: Points + LineStrings visible; Point-only still valid when lines missing; list-first on tile failure unchanged.
- Optional light polish only if already trivial in `trip-map.tsx` (keep single line style for Tier A); **no** Layla day-color / badge work in this change.

### Non-goals

- Implementing hybrid routing or calling OSRM from Next.js
- New map SDKs, new `NEXT_PUBLIC_*` keys beyond existing API + map style
- Client-invented LineStrings or FeatureCollections
- Changing claim/delete/edit/SSE contracts

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `trips`: Strengthen server-sourced route-line contract and document sibling BE dependency; verification when LineStrings are present

## Impact

- **Code:** Likely docs-only + optional tiny map paint tweak; `features/trips/trip-map.tsx` only if verification finds a real gap
- **APIs:** Consume existing raw GeoJSON — no new endpoints
- **Siblings:** Depends on guideagent `hybrid-routing-trip-polylines` for real LineStrings; parent vault `cross-trip-route-polylines`
- **Apply order:** Prefer BE apply first; FE apply can land docs anytime, browser proof after BE
