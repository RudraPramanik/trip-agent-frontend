## ADDED Requirements

### Requirement: Trip page shows a visual flight card and ranked hotel picks
When a dated trip has a flight plan, the trip page MUST show a visual flight card with a flight icon and origin and destination milestones when those airports are known. Hotel picks MUST appear after the outbound flight and before Day 1. Each stay stretch MUST show up to three ranked hotels when the backend returns them. Missing flight facts MUST keep unknown copy. Empty stays MUST keep "Stays are unavailable." Guest trip view MUST still work without a login wall.

#### Scenario: Dated trip shows hotels after the outbound flight
- **WHEN** a visitor opens a saved dated trip with an outbound flight and stay stretches
- **THEN** the hotel picks appear after the outbound flight and before Day 1
