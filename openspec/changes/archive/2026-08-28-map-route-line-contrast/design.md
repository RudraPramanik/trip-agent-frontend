## Context

See proposal.md — Why. `trip-map.tsx` already adds a GeoJSON source with a single line layer (`#2563eb`, width 3) and circle points. Hybrid BE + MapTiler style are in place; Playwright showed LineStrings in `/geojson` colocated with stops. Visibility fails because overlay color matches street blues.

## Goals / Non-Goals

**Goals:**
- Make itinerary routes obvious on MapTiler streets (and demotiles fallback)
- Minimal paint-only change in `trip-map.tsx`
- Preserve server-sourced GeoJSON and list-first contracts

**Non-Goals:**
- Day-by-day colors, animation, new packages
- Backend or GeoJSON schema changes

## Decisions

1. **Two line layers (casing + stroke)** on the same GeoJSON source  
   - Casing: wider, near-white/light stroke, lower z (added first)  
   - Route: thicker than today (e.g. width ~5–6), high-contrast color (e.g. deep orange / rose — not MapTiler road blue)  
   - Alternative rejected: width-only bump on `#2563eb` — still blends with streets.

2. **Points above both line layers**  
   - Keep circle layer last; optional slight radius/stroke bump for readability.

3. **No new env or packages**  
   - Paint constants in `trip-map.tsx` only.

## Risks / Trade-offs

- [Color clashes with brand] → Mitigation: pick one clear travel-map accent; adjustable later  
- [Casing looks heavy on demotiles] → Acceptable; clarity > subtlety for MVP  
- [Headless Playwright WebGL blank] → Browser proof in real Chrome; Network GeoJSON still required

## Migration Plan

1. Ship paint change; hard-refresh trip with LineStrings  
2. Rollback = revert `trip-map.tsx` paint only
