## Context

See proposal.md. Backend OpenAPI now returns `stay` plus `stays` on each stay stretch. Flight-plan reads already return sourced fare, flight number, schedule, airline, and connections when the source returned them.

## Goals / Non-Goals

**Goals:**
- Visual flight card from generated flight-plan fields.
- Hotel picks after the outbound flight.
- Up to three ranked hotel cards per stretch.

**Non-Goals:**
- Booking search UI.
- Invented airports, fares, or hotels.

## Decisions

### 1. Types come from OpenAPI
Run `npm run gen:types`. Do not hand-edit generated types.

### 2. Flight card restyles sourced facts
Keep the origin-to-destination route. Add a flight icon and origin and destination milestones. Show fare from `fare_total` and `fare_currency`. Show a short description from airline, flight number, schedule, and connections when present.

### 3. Hotel picks move after the outbound flight
Render stay stretches immediately after the outbound flight and before Day 1. Later stretches stay in that hotel area, labeled by day range. The return flight stays after the last day.

### 4. Render `stays`, fall back to `stay`
Show up to three hotels from `stays`. If `stays` is empty, show `stay` when present. Confirm-as-base stays tied to `place_id`.

## Risks / Trade-offs

- [Fewer than three hotels] → Show the hotels that exist.
- [Missing flight fact] → Keep unknown copy for that fact.
- [Stay or flight read fails] → Keep the day list usable.
