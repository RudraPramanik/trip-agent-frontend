## Purpose

Renders a visual sourced flight card and ranked hotel picks after the outbound flight.

## ADDED Requirements

### Requirement: Flight card is a visual sourced route
A dated flight card MUST show a flight icon and origin and destination milestones when those airports are known. It MUST show fare and a short description of airline, flight number, schedule, and connections only when those generated fields are present. When a fact is missing, the card MUST keep unknown copy for that fact. Missing origin MUST keep the card visible and MUST ask for origin. The card MUST NOT invent an airport, fare, flight number, schedule, or booking link.

#### Scenario: Source returns fare and flight facts
- **WHEN** the flight plan includes a fare total, a flight number, and departure and arrival times
- **THEN** the trip page shows a visual route card with those facts

#### Scenario: Missing facts keep unknown copy
- **WHEN** the flight plan has a route and unknown fare, flight number, and schedule
- **THEN** the visual route card stays visible and those facts keep unknown copy

#### Scenario: Missing origin still asks
- **WHEN** a dated trip returns `origin_needed=true`
- **THEN** the flight card asks for origin and does not invent an airport or a fare

### Requirement: Hotel picks appear after the outbound flight
When a dated trip shows an outbound flight card, hotel picks MUST appear after that outbound flight and before Day 1. The return flight MUST stay after the last day. Each stretch MUST render up to three hotels from generated `stays`, or from `stay` when `stays` is empty. The page MUST NOT invent another hotel. Confirm-as-base MUST appear only when the hotel includes `place_id`. Empty hotel lookup MUST keep "Stays are unavailable."

#### Scenario: Dated trip shows hotels after outbound flight
- **WHEN** a saved dated trip has an outbound flight card and at least one stay stretch
- **THEN** the hotel picks appear after the outbound flight and before Day 1

#### Scenario: Three hotels render as picks
- **WHEN** a stay stretch returns three hotels in `stays`
- **THEN** the trip page shows those three hotel cards

#### Scenario: One hotel stays honest
- **WHEN** a stay stretch returns one hotel
- **THEN** the trip page shows that one hotel and does not invent a second hotel
