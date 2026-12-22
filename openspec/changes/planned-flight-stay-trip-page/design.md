## Context

Backend OpenAPI now exposes `travel_dates`, trip dates, flight-plan, and stay-stretches. Flags default off, so empty reads must keep today's trip page usable.

## Goals / Non-Goals

**Goals:**
- Date field on compose.
- Flight then days then return flight.
- One stay stretch with the days it covers.

**Non-Goals:**
- Asking for origin or GPS.
- Booking copy or invented prices.

## Decisions

### 1. Types come from OpenAPI
Run `npm run gen:types`. Do not hand-edit `types/generated/api.d.ts`.

### 2. Empty reads fall back
If flight-plan is unavailable or fails, omit the flight card. If stay-stretches is empty or fails, keep the existing Stay block.

### 3. No origin prompt
The flight card may show the inferred origin city or airport returned by the API.
