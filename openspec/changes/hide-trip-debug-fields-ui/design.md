## Context

See proposal.md — Why. Trip detail and My trips still render trip status labels such as `failed` or `complete`. Guest claim and My trips still render leftover FRONTEND_URL bounce helper sentences. Specs now require those visitor labels to stay hidden.

## Goals / Non-Goals

**Goals:**
- Stop rendering the debug dump and leftover helper copy
- Keep title, day count, claim, and delete
- Hide trip status labels on trip detail and My trips
- Update the trip-header docs line

**Non-Goals:**
- Changing trip GET parsing or generated types
- Cleaning `/dev/ui`
- Adding a hidden debug panel

## Decisions

1. **Remove the header dump from `trip-detail.tsx`**  
   Drop preference chip rendering, the Search focus / Route start lines, and the status badge. Keep the Itinerary title, day count, claim, and delete.  
   *Alternative:* CSS-hide the dump — rejected; the text would still be in the page.

2. **Leave `trip-location-summary.ts` unused by the page, or delete it if nothing else imports it**  
   After the page stops calling those helpers, the module is dead for visitor UI. Prefer deleting unused exports rather than keeping a hidden formatter.  
   *Alternative:* keep the helpers for a future debug view — out of scope.

3. **Strip helper sentences only**  
   Keep Login to claim and My trips Login. Keep existing claim failure toasts.  
   *Alternative:* rewrite claim helper into softer product copy — not requested.

4. **Hide the My trips status badge**  
   Drop `{trip.status}` from list cards. Keep days, the detail link, and delete.  
   *Alternative:* keep status on the list only — rejected; travelers asked not to see passed/failed in the frontend.

5. **Do not touch `/dev/ui`**  
   That gallery is outside the named product surfaces.

## Risks / Trade-offs

- [Located-trip facts disappear from the product page] → They remain on the API payload; this change does not add a debug panel.
- [Docs still mention preference chips] → Update `docs/feature_ui.md` in the same change.

## Migration Plan

Ship as one frontend PR. Rollback = revert the UI/docs commit. No API migration.
