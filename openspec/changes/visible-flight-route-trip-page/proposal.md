## Why

Dated trips hide the flight card when origin is unresolved, and the current card is a text stack. Backend OpenAPI now owns optional `origin`, flight-plan `enabled` / `origin_needed`, and `POST /trips/{id}/flight-origin`.

## What Changes

- After `npm run gen:types`, add an optional origin field on compose and submit generated `origin`.
- On a dated flag-on trip, always show a flight route card above Day 1. Missing origin asks on the card. Known origin draws origin to destination.
- Keep the itinerary usable when the flight read is loading or fails. Do not invent fares, airports, or booking copy.

## Capabilities

### New Capabilities

- `visible-flight-route-ui`: Compose origin plus always-visible dated flight route card.

### Modified Capabilities

- `planner`: Compose may send generated `origin`.
- `trips`: Trip page shows the dated flight card even when origin is missing.

## Impact

- `features/planner/compose-form.tsx`, `features/trips/`, `lib/api/trips.ts`, generated types.
- Non-goals: booking, GPS, invented prices.
