## Why

Hotel cards already render after save, and backend OpenAPI now returns live stay totals plus sourced flight fare, flight number, schedule, airline, and connections. Parent change `live-nuitee-trip-cards` asks this frontend to show those facts from generated types.

## What Changes

- Run `npm run gen:types` after backend OpenAPI exists.
- Hotel cards show a live total without a sandbox label when `quote_kind` is not `sandbox`. Sandbox quotes stay labeled.
- Flight cards show fare, flight number, schedule, airline, and connections only when those generated fields are present. Missing facts keep unknown copy.
- Empty, loading, or failed stay or flight reads keep the itinerary usable. Missing origin still asks on the flight card. No booking link.

## Capabilities

### New Capabilities

- `live-nuitee-trip-ui`: Trip-page live hotel totals and sourced flight facts from generated fields.

### Modified Capabilities

- `trips`: Stay cards and flight cards show sourced facts only when the backend returned them.

## Impact

- `features/trips/flight-block.tsx`, stay price copy, `lib/api/trips.ts`, generated types.
- Non-goals: checkout, invented fares, booking links, hand-edited generated types.
