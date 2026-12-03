## Context

See proposal.md for why. The Stay block is a static paragraph in `features/trips/trip-page.tsx`. Stop rows in `features/trips/trip-detail.tsx` have no image. `category-art` is the non-photo treatment. Trip HTTP already lives in `lib/api/trips.ts` and uses the shared client with credentials. Slice 6 selection already splits `suggested` off the route. This change starts only after guideagent OpenAPI includes the stays and media routes.

## Goals / Non-Goals

**Goals:**

- One stays read and one trip-media read on the trip page.
- Pure helpers covered by `node --test`, with no new dependency.

**Non-Goals:**

- Per-place media fetches, explore cards, map style switching, and any hand-written copy of generated types.

## Decisions

### 1. Two reads, both owned by the trips feature

Add the stays GET, the confirm POST, and the trip media GET in `lib/api/trips.ts`. Query hooks stay in `features/trips/`. The page module keeps its current rule: it mounts UI and does not call `fetch` itself. Do not add `lib/api/places.ts` get-media for this slice. The batch trip read is enough, and a per-stop fan-out would multiply failures.

Wire types come from `npm run gen:types` after the backend schema is served. Domain helpers may narrow those types. They must not re-declare the payload.

### 2. Empty and error states stay local

`StayBlock` replaces the static paragraph. A non-empty `suggestions` array renders name, `distance_to_base_km`, "Price unknown", and "Availability unknown". It does not render `url`, price numbers, or ratings even if a future payload grows them. An empty array, a 404, or a network error renders "Stays are unavailable." and does not replace the day list. A 403 on stays, when the trip itself loaded, uses that same empty copy. The trip-level 403 panel remains the one already driven by trip GET.

The confirm control is a mutation with no automatic retry. Success invalidates the trip, GeoJSON, and stays queries. Failure toasts or an inline error and does not clear the loaded trip. The control is not rendered for an empty list.

### 3. Photo or gradient is a pure choice

A helper takes a media list and returns either the first item whose `attribution` is non-empty, or the gradient. The stop row shows that image and the attribution as text under it, not only as a `title`. `onError` switches that stop to the gradient. A failed media query passes an empty list into the same helper, so every routed stop stays on the gradient. Suggested and removed rows are unchanged and do not look up media.

The helper lives next to the existing trip-selection helpers and is imported by the stop row. `node --test` covers: credited item wins, empty list is gradient, missing attribution is gradient, stay-empty copy is the static sentence.

### 4. Apply order

Do not start UI wiring until `types/generated/api.d.ts` contains the new schemas. If OpenAPI is missing, stop and point at the backend change. Do not invent a fallback DTO.

## Risks / Trade-offs

- [Hotlinked images fail or are slow] → The stop falls back to the gradient. The day list does not wait on the image.
- [Flags off look like "no hotels"] → That is the intended empty copy. The UI does not read the flags.
- [Confirm changes the route under the visitor] → Refetch trip and GeoJSON so markers match the new base. The stay itself is still not a marker.

## Migration Plan

Ship after the backend PR. Rollback is a frontend revert: the Stay paragraph and gradient cards return. No frontend env var and no migration.

## Open Questions

None.
