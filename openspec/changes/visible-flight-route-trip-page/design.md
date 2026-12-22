## Context

See proposal.md. Compose already has Dates. `FlightBlock` currently returns null when `available` is false.

## Decisions

### 1. Types come from OpenAPI
Run `npm run gen:types` against the live backend. Do not hand-edit generated types.

### 2. Card visibility uses trip dates plus plan state
Show the card when `trip.start_date` is set and the plan is loading, failed, or `enabled`. Hide when the loaded plan has `enabled=false`.

### 3. Origin write uses the generated POST
`POST /trips/{id}/flight-origin` through `lib/api/trips.ts`. Invalidate the flight-plan query on success.

## Risks / Trade-offs

- [Flag-off dated trip flashes a loading shell] → Hide after the plan returns `enabled=false`.
