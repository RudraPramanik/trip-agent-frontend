## Why

Compose still has no travel-date field, and the trip page has no planned flight or day-stretch stays. Backend OpenAPI now owns `travel_dates`, `start_date`/`end_date`, `GET /trips/{id}/flight-plan`, and `GET /trips/{id}/stay-stretches`.

## What Changes

- Add a free-text date field on compose and submit generated `travel_dates`.
- After `npm run gen:types`, render the outbound flight first, then the days, with stay stretches beside the days they cover, and the return flight after the last day when supplied.
- Keep the itinerary usable when flight or stay reads are empty or fail. Do not invent fares, hotel prices, or booking copy.

## Capabilities

### New Capabilities

- `planned-flight-stay-ui`: Compose dates plus trip-page flight and stay-stretch order.

### Modified Capabilities

- `planner`: Compose may send generated `travel_dates`.
- `trips`: Trip page may show a planned flight and clustered stays from the new reads.

## Impact

- `features/planner/compose-form.tsx`, `features/trips/`, `lib/api/trips.ts`, generated types.
- Non-goals: booking, origin prompt, invented prices.
