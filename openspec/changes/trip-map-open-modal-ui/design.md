## Context

See proposal.md — Why. `trip-page.tsx` mounts `TripMap` only as an inline grid block. There is no Open map control, no Sheet, and no Expand control. `components/ui/sheet.tsx` already exists. List-first collapse on tile, style, or GeoJSON failure stays.

## Goals / Non-Goals

**Goals:**
- Narrow trip detail stays list-first and can open the map in a sheet/modal
- Wide trip detail keeps the side map and can expand it into a larger modal
- One MapLibre instance at a time
- Update the mobile map docs line

**Non-Goals:**
- Changing GeoJSON parsing or generated types
- Reopening a map that collapsed after failure
- Adding a Dialog primitive

## Decisions

1. **Reuse the existing Sheet as the modal**  
   Use a near-full viewport bottom sheet so Close stays reachable above the phone bottom nav.  
   *Alternative:* add Dialog — rejected; Sheet already traps focus.

2. **Narrow: Open map, no inline map**  
   Keep the day list first. Open map mounts `TripMap` in the sheet.  
   *Alternative:* keep the short inline map and only add expand — rejected; the dedicated open surface is the request.

3. **Wide: side map plus Expand**  
   Keep the sticky split. Expand opens the same map in the sheet and unmounts the inline map while the sheet is open.  
   *Alternative:* modal-only on desktop — rejected; the split layout stays.

4. **Resize after the sheet opens**  
   Observe the map container and call MapLibre `resize` so tiles fill the larger box.  
   *Alternative:* remount without resize — rejected; MapLibre often paints blank after a size change.

## Risks / Trade-offs

- [MapLibre renders blank after the sheet opens] → Resize on container size change; keep one mount.
- [Bottom nav covers the sheet] → Cap sheet height and pad for the nav and safe area.

## Migration Plan

Ship as one frontend PR. Rollback = revert the UI/docs commit. No API migration.
