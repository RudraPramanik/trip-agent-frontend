## Context

See proposal.md — Why. MapLibre `trip-map.tsx` already has a LineString layer; FE specs already forbid inventing coordinates. Sibling BE change supplies geometry. Parent vault tracks apply order.

## Goals / Non-Goals

**Goals:**
- Make the FE remote self-sufficient for agents: docs + verification against real LineStrings
- Preserve list-first and no-client-synthesis contracts

**Non-Goals:**
- Day-colored Layla polish, new map packages, OSRM from the browser
- Blocking FE docs merge on BE merge (docs can land first; browser proof after BE)

## Decisions

1. **Docs + verify first; no required paint rewrite**
   - Existing single-color line layer is Tier A. Only touch `trip-map.tsx` if verification finds a real bug.
   - Alternative rejected: FE crow-flies “until BE ships” — violates AGENTS.md / trips spec.

2. **Apply order**
   - Document BE-first for end-to-end proof; FE OpenSpec tasks split “docs anytime” vs “browser proof after BE”.

## Risks / Trade-offs

- [Proof blocked if BE not applied] → Mitigation: checklist task gated; docs still ship
- [Confusion with basemap vs routes] → Mitigation: docs distinguish `NEXT_PUBLIC_MAP_STYLE_URL` from GeoJSON LineStrings

## Migration Plan

1. Land docs cross-links in this repo
2. After guideagent hybrid is live with `ROUTING_BACKEND=hybrid`, generate/reoptimize a trip and confirm Network GeoJSON + map lines
3. No FE rollback needed beyond reverting docs if abandoned
