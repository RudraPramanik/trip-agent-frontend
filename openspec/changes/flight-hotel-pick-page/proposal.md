## Why

Stay stretches currently show one hotel after each stretch's last day, and the flight card is a text route. Parent change `flight-hotel-pick-cards` asks this frontend to show a visual flight card and up to three ranked hotel picks after the outbound flight. Backend OpenAPI now owns `stays` on each stretch.

## What Changes

- Run `npm run gen:types` after backend OpenAPI exists.
- Restyle the flight card with a flight icon, origin and destination milestones, sourced fare, and a short sourced description. Missing facts keep unknown copy. No booking link.
- Place hotel picks after the outbound flight and before Day 1. Render up to three ranked hotel cards per stretch from `stays`, falling back to `stay`. Keep confirm-as-base as the pick action.
- Empty, loading, or failed stay or flight reads keep the itinerary usable. Guest trip view still works without a login wall.

## Capabilities

### New Capabilities

- `flight-hotel-pick-ui`: Visual sourced flight card and ranked hotel picks after the outbound flight.

### Modified Capabilities

- `trips`: Trip page shows a visual flight card and up to three hotel picks after the outbound flight.

## Impact

- `features/trips/flight-block.tsx`, `stay-stretch-block.tsx`, `trip-detail.tsx`, generated types.
- Non-goals: checkout, invented hotels or fares, booking links, hand-edited generated types.
