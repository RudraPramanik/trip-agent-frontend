## ADDED Requirements

### Requirement: Trip page stay areas use hotel cards
When stay stretches or stay suggestions are present, the trip page MUST render hotel cards from generated stay fields. Empty stays MUST keep "Stays are unavailable."

#### Scenario: Dated trip shows a sourced stay card
- **WHEN** a saved trip stay stretch returns a hotel with a name
- **THEN** the trip page shows that hotel name on the stretch card
