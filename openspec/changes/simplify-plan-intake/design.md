## Context

See proposal.md for why. Today home search (`DestinationSearch`) keeps the typed query in component state and only writes `?destination=<uuid>` on row click, so `ResolveResults` stays mounted. `ReadinessCard` already fetches readiness and calls prepare, and it already swaps Prepare for a Generate link at `place_count >= 10`, but it also renders tier, score, enriched percent, and indexed percent. Compose (`PlannerCompose`) prints the uuid and collects optional `base_lat` / `base_lng` behind a disclosure. There is no `GET /destinations/{id}` for a display name. Explore mounts the same `DestinationSearch` and already hides it behind **Change place** once a feed exists.

## Goals / Non-Goals

**Goals:**

- Lock a home selection into a chip without a client global store, and unmount the other resolve options.
- Keep the prepare and readiness HTTP flow, and show only the get-places or generate action plus failure copy.
- Submit the same `PlanRequest` with coordinates unset and the destination id hidden.

**Non-Goals:**

- New endpoints, DTO fields, or a destination-by-id lookup.
- Auto-starting prepare.
- Changing Explore search into a chip.
- Removing Days or Stay from compose.
- Changing planner SSE, clarification, or the 409 gate.

## Decisions

### 1. Home opts into the chip; Explore does not

`DestinationSearch` gains an explicit selected mode used only by home. Home passes the current `destination` id (and display label when present). While that id is set, the component renders the chip, does not render `ResolveResults`, and does not run resolve. Clear calls `router.replace` on `/` with both `destination` and the label removed, then focuses an empty field.

Explore’s empty search and **Change place** sheet keep calling `DestinationSearch` with no selected lock, even when `?destination=` is already on `/explore`. Inferring the lock from the URL inside the shared component would trap **Change place**.

Alternative considered: always lock whenever `?destination=` is on the page. Rejected because Explore and home share the component.

### 2. Display name is a `place` query value, not store state

On select, write `?destination=<id>&place=<display name>` (encode the name; append country only in the visible chip if it is separate from `display_name`). `place` is display-only. Do not put it in Zustand. The destinations spec forbids a client global store for selection, and there is no destination-by-id endpoint to recover the name after a cold load.

Generate links from home include `place` when it is known. Compose reads `place` for the heading. A bookmark or Explore link that has only `destination` shows generic selected-place copy and still submits the id. The chip and compose MUST NOT print the uuid in that fallback.

Alternative considered: sessionStorage keyed by id. Rejected because a URL value survives refresh and share without a new store.

### 3. Quiet gate stays inside the readiness card

Keep `useDestinationReadiness` and `useDestinationPrepare`. Do not auto-call prepare. Render:

- `place_count >= 10`: **Generate trip** link to `/generate?destination=<id>` plus `place` when known. No metric list, no tier badge, no sparse or limited message.
- below 10, idle: **Get places for this trip**.
- in flight: that button disabled, one line (“Finding places…”). Same 2s poll and ~120s timeout.
- timeout still short, 404, readiness error, 429: keep the current failure copy and retry. Those are the only extra lines.

Omit `radius_km` on prepare, as today. **Generate trip** remains a navigation link, not a planner POST.

### 4. Compose drops the coordinate controls and the visible id

Remove the advanced `<details>` block and the mono uuid in `CardDescription`. Keep the hidden `destination_id` input. `toPlanRequest` keeps sending `base_lat` and `base_lng` as null because the fields are absent. Days and Stay stay. Home hero copy should describe search, then get places when needed, then generate — not “prepare” as a scored step.

## Risks / Trade-offs

- [Explore regression if the chip keys off the URL] → Selected mode is an explicit home prop. Explore call sites stay unlocked.
- [Cold links have no place name] → Generic label, id still submitted, uuid never shown.
- [Sparse quality warning disappears] → Generate stays allowed at the floor; 409 `destination_not_ready` on compose is unchanged. Accepted so the home card stays one action.
- [Older unsynced prepare delta still describes a metrics card] → This change is the visible contract. Implement the quiet gate here; do not reintroduce tier, score, or index percent.

## Migration Plan

Frontend-only UI change. No data migration. Rollback is reverting the frontend commit; prepare, readiness, and generate requests stay compatible either way.

## Open Questions

None. Button labels, the `place` query key, and the home-only chip are fixed above.
