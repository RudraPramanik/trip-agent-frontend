## Purpose

Defines frontend behavior for optional compose origin and a dated trip page that always shows a flight route card.

## ADDED Requirements

### Requirement: Compose origin field
Compose MUST offer an optional origin text field beside Dates and MUST submit generated `origin` only when the visitor typed a value.

#### Scenario: Origin is posted with the brief
- **WHEN** the visitor types `Dhaka` in origin and submits
- **THEN** generate receives `origin` `Dhaka`

### Requirement: Dated trips show a route card
When the trip has a start date and the flight plan is enabled, the page MUST show a flight card above Day 1. Known airports MUST render as a route. Missing origin MUST ask the owner for origin. The card MUST NOT invent a fare or airport.

#### Scenario: Local dated trip asks for origin
- **WHEN** a dated trip returns `origin_needed=true`
- **THEN** the card stays visible and asks for origin
