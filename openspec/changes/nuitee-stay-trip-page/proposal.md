## Why

Saved trips still show unknown-price stay copy. Backend OpenAPI now returns sourced hotel card fields after save. Parent change `nuitee-stay-cards` asks this frontend to render those cards from generated types.

## What Changes

- Run `npm run gen:types` after backend OpenAPI exists.
- Stay stretch and Stay block render hotel cards: name always, and photo, rating, and stay total only when present.
- Sandbox quotes are labeled when `quote_kind` is `sandbox`. Missing price keeps "Price unknown".
- Empty, loading, or failed stay reads keep the itinerary usable. Empty stays keep "Stays are unavailable."
- Confirm-as-base stays available when `place_id` is present. No booking link and no stay route marker.

## Capabilities

### New Capabilities

- `nuitee-stay-trip-ui`: Trip-page hotel cards from generated stay fields.

### Modified Capabilities

- `trips`: Stay stretch and Stay block show sourced hotel facts.

## Impact

- `features/trips/stay-block.tsx`, `features/trips/stay-stretch-block.tsx`, generated types.
- Non-goals: checkout, invented prices, booking links, hand-edited generated types.
