## ADDED Requirements

### Requirement: Trip page shows live hotel and sourced flight facts
When stay stretches or stay suggestions include a live stay total, the trip page MUST show that total without a sandbox label. When the flight plan includes sourced fare, flight number, schedule, airline, or connections, the trip page MUST show those facts. Missing facts MUST keep unknown copy. Empty stays MUST keep "Stays are unavailable."

#### Scenario: Dated trip shows a live stay total
- **WHEN** a saved trip stay stretch returns a hotel with a live stay total
- **THEN** the trip page shows that total and does not label it as a sandbox quote
