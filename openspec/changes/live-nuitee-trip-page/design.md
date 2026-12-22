## Context

See proposal.md. Backend OpenAPI now owns live `quote_kind` and sourced flight-plan fields. Stay cards already render hotel facts. The flight card still prints unknown fare, flight number, and schedule.

## Goals / Non-Goals

**Goals:**
- Live hotel totals without a sandbox label.
- Sourced flight facts on the existing route card.
- Honest unknown copy.

**Non-Goals:**
- Booking search UI.
- Invented airports or fares.

## Decisions

### 1. Types come from OpenAPI
Run `npm run gen:types`. Do not hand-edit generated types.

### 2. Flight facts stay on the route card
Keep the origin-to-destination route. Show fare from `fare_total` and `fare_currency`. Show per-leg flight number, airline, times, and connection airports when present.

### 3. Longer flight-plan timeout
Live flight search can outlast the default 20s GET budget. Use the same 60s budget as stay reads.

## Risks / Trade-offs

- [Connecting overnight journey] → Show sourced connection airports and times.
- [Missing fact] → Keep unknown copy for that fact.
