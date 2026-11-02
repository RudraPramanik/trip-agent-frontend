## Context

See proposal.md for why. Trip detail (`features/trips/trip-page.tsx`) already stacks `TripDetail` and a read-only `PlacesPicker` under the days, beside the map on a wide viewport. `PlacesPicker` loads one page of `GET /api/v1/places?destination_id=` via `usePlaces`. The API default page size is 20 and the maximum `size` is 100. There is no category query. `PlaceOut.category` is already on each row (`restaurant`, `cafe`, and the other scraper categories).

Day **Add stop** mounts the same picker with `onSelect` and posts the existing add-stop body. Guests see that control disabled.

Public config in `lib/config.ts` is `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_MAP_STYLE_URL`. `TripOut` has `destination_id` and stops. It has no destination display name, travel dates, or origin city. No stays partner id exists.

## Goals / Non-Goals

**Goals:**

- Swap the bottom mixed catalog for a read-only Eat list of `restaurant` and `cafe`.
- Leave Add stop on the unfiltered catalog.
- Render Stay as unavailable copy, with no vendor request.
- Keep the day timeline, map, and list-first rules untouched.

**Non-Goals:**

- A new env var, endpoint, or DTO field.
- Walking the catalog with a category filter on the server.
- A flights block, hotel scrape, or affiliate URL.
- Changing `TripDetail` day editing, claim, or delete.

## Decisions

### Eat is a category prop on the existing picker

Add an optional category allow-list to the places list UI. The trip page passes `restaurant` and `cafe` for the section under the days and titles it Eat. Add stop omits the prop, so it still receives every category from the same query.

Alternative: a second trip-only list component. That would duplicate loading, empty, and error UI. The picker already owns those states.

Alternative: drop non-food rows inside `usePlaces` for every caller. That would hide museums from Add stop.

### Eat walks existing pages, capped

Request `size=100` (the documented maximum) and follow `has_next` with the existing `page` parameter, up to 5 pages (500 places). Eat then filters those rows by category.

If `has_next` is still true at the cap, Eat shows the filtered rows plus copy that more of the catalog was not loaded. It does not use the “no restaurants” empty state in that case unless the loaded rows also contain no food places — and even then the copy must say the catalog was not fully loaded.

One page of 20 was rejected because food places can sit past the first page, and an empty Eat state would be false.

A new `category` query was rejected because OpenAPI does not define it.

### Stay is static unavailable copy

Stay is a short block under Eat in `trip-page.tsx` (or a tiny trip feature component with no HTTP). Copy states that stays are unavailable. No anchor, no price, no hotel names.

A config reader for a future affiliate id was rejected. Adding `NEXT_PUBLIC_*` is out of scope, and a reader with no variable would imply a partner that does not exist. When a partner id is added to module config later, this block is the place to swap in one outbound link.

Coordinates on stops could build a map-search URL without a new env var. That still sends the visitor to a lodging search and was left out of the agreed Stay behavior, which is the unavailable state until a partner id exists.

### The trip page keeps mounting features

`app/trips/[id]` continues to mount the trip feature barrel. Eat and Stay are not fetched from the page module. Eat reuses the places feature. Stay has no query.

## Risks / Trade-offs

- [Risk] A destination with more than 500 places hides later restaurants. → The cap copy admits the catalog was not fully loaded. Radius-seeded destinations are expected to stay under that cap. Raising the cap is a follow-up, not a new API.
- [Risk] Extra place pages add latency under the itinerary. → At most five GETs, each abortable with the existing places query signal. The day list renders from the trip query and does not wait on Eat.
- [Risk] Category strings drift (`Restaurant` vs `restaurant`). → Match the lowercase values the scrapers already persist (`restaurant`, `cafe`). Unknown categories stay out of Eat and stay in Add stop.
- [Risk] Visitors read Stay as a broken hotel search. → The copy says unavailable, not a failed search, and shows no prices.

## Migration Plan

Frontend-only UI change. Ship with the trip page. Rollback is reverting the Eat filter and the Stay block; trip GET, places GET, and add-stop are unchanged.

## Open Questions

None. A stays partner link waits for a later change that introduces the config value on purpose.
