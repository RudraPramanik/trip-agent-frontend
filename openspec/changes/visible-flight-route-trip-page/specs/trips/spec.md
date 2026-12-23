## ADDED Requirements

### Requirement: Flight card stays on dated trips
A dated trip page MUST keep a flight card visible when origin is missing, the flight read is loading, or the flight read fails. Flag-off plans with `enabled=false` MUST keep the current no-card behavior.

#### Scenario: Failed flight read keeps the shell
- **WHEN** a dated trip flight read fails
- **THEN** the card shell remains and the days stay usable
