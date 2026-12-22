## Purpose

Renders live hotel totals and sourced flight facts on the trip page from generated fields.

## ADDED Requirements

### Requirement: Stay cards show live totals without a sandbox label
The Stay block and stay stretch MUST show the hotel `name`. They MUST show `photo_url`, `star_rating`, and `price_total` only when those generated fields are present. When `quote_kind` is `sandbox`, the card MUST say the price is a sandbox quote. When `price_total` is present and `quote_kind` is not `sandbox`, the card MUST show the total without a sandbox label. The card MUST NOT invent a booking link or a route marker.

#### Scenario: Live stay total is shown
- **WHEN** a stay suggestion includes a name and a live stay total
- **THEN** the trip page shows that hotel name and total, and it does not label the total as a sandbox quote

#### Scenario: Sandbox quote stays labeled
- **WHEN** a stay suggestion has `quote_kind` `sandbox` and a stay total
- **THEN** the card says the price is a sandbox quote

### Requirement: Flight cards show only generated sourced facts
A flight card MUST keep the origin-to-destination route when those airports are known. It MUST show fare, flight number, schedule, airline, and connection facts only when those generated fields are present. When a fact is missing, the card MUST keep unknown copy for that fact. Missing origin MUST keep the card visible and MUST ask for origin. The card MUST NOT invent an airport, fare, flight number, schedule, or booking link.

#### Scenario: Source returns fare, flight number, and times
- **WHEN** the flight plan includes a fare total, a flight number, and departure and arrival times
- **THEN** the trip page shows those facts on the flight card

#### Scenario: Missing facts keep unknown copy
- **WHEN** the flight plan has a route and unknown fare, flight number, and schedule
- **THEN** the card keeps unknown copy for those facts

#### Scenario: Missing origin still asks
- **WHEN** a dated trip returns `origin_needed=true`
- **THEN** the flight card asks for origin and does not invent an airport or a fare
