## ADDED Requirements

### Requirement: Home intake presents inside the professional plan stage

Home destination intake (resolve search, selected-place chip, quiet place-count gate) MUST render inside the professional plan stage on `/`. Before selection, the stage MUST keep search as the primary control. After selection, the stage MUST show the selected-place chip with clear, MUST unmount other resolve options, and MUST show a single next-action control from the quiet place-count gate (**Get places for this trip** or **Generate trip**). The stage MUST NOT show destination UUIDs, readiness tier/score/percent metrics, or prepare internals beyond a single non-metric status line while waiting. Wire contracts for resolve, readiness, prepare, and generate navigation MUST remain unchanged. Explore search MUST stay typeable and MUST NOT use the locked home chip pattern.

#### Scenario: Stage before selection

- **WHEN** a guest opens `/` with no `destination` query
- **THEN** the plan stage shows brand presence and a typeable destination search as the primary control, and the place-count gate is not shown

#### Scenario: Stage after selection

- **WHEN** a destination is selected on home
- **THEN** the plan stage shows the selected-place chip with clear, does not keep other resolve rows in the document, and shows exactly one primary next action from the quiet place-count gate

#### Scenario: Stage does not expose system ids

- **WHEN** a destination is selected on home
- **THEN** the destination UUID is not shown as visitor-facing copy, and readiness metrics are not shown
