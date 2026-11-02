## Why

Home ends at the destination search. Visitors never see stays, flights, or food as part of the first screen, so the product reads as a form instead of a travel stage. Live hotel and flight inventory still does not exist, and the first screen should not pretend it does.

## What Changes

- On `/`, directly under the existing search stage, add three editorial hero rails: **Stay**, **Flights**, and **Eat**.
- Each rail is a short horizontal row of photo cards (place name, one line, image credit). The band sits on a light surface under the dark search stage so photography is readable and search stays the primary control.
- Cards are curated editorial content with openly licensed images. They show no price, availability, booking state, or vendor.
- Activating a card prefills the existing home destination search with that card’s place name so resolve runs through the current contract. It does not write a destination id, open generate, or start a booking.
- Leave trip detail as it is: Eat stays on the saved trip, Stay stays unavailable, and that page still has no flights section.

Out of this change: live fares, hotel inventory, affiliate or partner links, new API endpoints, new `NEXT_PUBLIC_*` variables, scraping, and any change to `/explore` or `/trips/{id}`.

## Capabilities

### New Capabilities

- `home-discovery`: Editorial Stay, Flights, and Eat rails on the home stage, under destination search, with honest photography and a search handoff that does not invent a destination.

### Modified Capabilities

- None. Home resolve, readiness, generate navigation, and the trip-page Eat / Stay / no-flights contracts stay as already specified.

## Impact

- Frontend only (`guideagent-frontend`): `app/page.tsx` mounts a new home feature. Card copy and image credits live in that feature as static content. The page module still does not call the JSON gateway, `fetch`, or Query.
- No backend, OpenAPI, parent vault, or env contract changes. Images are remote openly licensed URLs already chosen in the curated set, not a media enrich job.
- A card click reuses home destination resolve. It does not call places, flights, or lodging APIs.
