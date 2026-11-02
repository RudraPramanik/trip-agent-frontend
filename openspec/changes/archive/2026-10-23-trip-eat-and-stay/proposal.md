## Why

A saved trip ends in a day timeline plus one mixed place catalog. Visitors looking for where to eat or where to stay get the same undifferentiated list, and there is no honest stays slot. Restaurants are already in that catalog. Live hotel and flight inventory is not, and this change should not pretend it is.

## What Changes

- On `/trips/{id}`, under the day timeline, replace the mixed **Places** catalog with an **Eat** section that lists only `restaurant` and `cafe` places from the existing destination catalog.
- Keep day-level **Add stop** on the full catalog so non-food stops can still be added. Eat itself stays a read-only list, matching today’s bottom catalog.
- Add a **Stay** section on the same page. With no affiliate id in the public frontend config, it shows an explicit unavailable state. It does not show rates, hotel names from a vendor, or a reservation.
- Leave the day-by-day itinerary, map, and list-first layout as they are.
- No new routes, endpoints, DTO fields, or `NEXT_PUBLIC_*` variables.

Out of this change: a flights section, a second itinerary block, home-page category bands, hotel scraping, referral deep links, and any live price or availability UI. A partner link can be a later change once a public affiliate id is an agreed config value.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `trips`: Trip detail gains an Eat catalog (restaurant and cafe only) under the days, and a Stay slot that stays empty and honest until a stays partner is configured. Day-add still uses the unfiltered catalog. Itinerary, map, and auth contracts stay as specified.

## Impact

- Frontend only (`guideagent-frontend`): `features/trips/trip-page.tsx` and the places list UI it mounts (`features/places/`). Day add-stop keeps calling the same `GET /api/v1/places?destination_id=` list.
- Eat filters `PlaceOut.category` on the client. List query params stay `destination_id`, `page`, and `size` (size at most 100). No category query is added.
- Stay does not call a vendor. `lib/config.ts` still exposes only `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_MAP_STYLE_URL`.
- Backend, OpenAPI, and parent vault files are unchanged. The empty Stay slot is the frontend face of the existing parent booking rule that a trip is complete without a lodging vendor and that the UI must not invent rates.
