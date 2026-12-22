## Purpose

Defines compose date intake and trip-page order for a planned flight and clustered stays.

## ADDED Requirements

### Requirement: Compose offers a free-text travel date
The generate compose surface MUST offer a travel-date text field. The visitor MUST be able to type a date or range in a common free-text form. The primary compose path MUST NOT require latitude or longitude. Submit MUST send generated `PlanRequest` fields only, including `travel_dates` when the visitor typed a value.

#### Scenario: Free-text dates are submitted with the brief
- **WHEN** a visitor enters a destination, a trip brief, and a free-text date such as `12 Jan to 15 Jan`
- **THEN** generate receives that date text as `travel_dates` and does not require map coordinates

### Requirement: Trip page shows flight then days
On an accessible saved trip, the trip page MUST read `GET /api/v1/trips/{id}/flight-plan` and `GET /api/v1/trips/{id}/stay-stretches` with credentials and an abort signal. When the flight plan is available, the outbound flight MUST render before Day 1. When a return leg is supplied, it MUST render after the last day. Each stay stretch MUST sit with the days it covers. The page MUST NOT ask for origin or GPS. The page MUST NOT show booking copy, invented fares, or invented hotel prices.

#### Scenario: Flight sits above day one
- **WHEN** a visitor opens a saved trip whose flight plan is available
- **THEN** the outbound flight appears above Day 1

#### Scenario: Empty flight or stay reads keep the itinerary
- **WHEN** the flight-plan or stay-stretches read is empty or fails
- **THEN** the day timeline remains usable
