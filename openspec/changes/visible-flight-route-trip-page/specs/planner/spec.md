## ADDED Requirements

### Requirement: Compose may send origin
The compose form MUST send generated PlanRequest `origin` when the optional origin field is non-empty.

#### Scenario: Empty origin is omitted
- **WHEN** the visitor leaves origin blank
- **THEN** the generate body does not invent an origin value
