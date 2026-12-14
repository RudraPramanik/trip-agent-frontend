## ADDED Requirements

### Requirement: Plan stage first viewport stays brand-forward and contract-true

The home plan stage MUST present a single first-viewport composition: the Wandr brand as a hero-level signal, one primary headline, one short supporting line, and the destination search (plus readiness next-action when `?destination=` is present) as the primary interaction. Decorative atmosphere (gradient, pattern, or labelled stock/editorial imagery) MUST NOT invent destination-specific photos or readiness metrics. Resolve debounce, hub/ambiguous HITL, Prepare below floor, Generate as navigation only, empty/error/retry honesty, guest reachability, and barrel-only page mounts MUST still hold as already specified. The system MUST NOT turn the first viewport into a multi-promo dashboard or a chat workspace.

#### Scenario: First viewport is one composition

- **WHEN** a guest opens `/` with no destination selected
- **THEN** the first viewport shows brand, one headline, one short supporting line, and usable destination search without login

#### Scenario: Atmosphere does not invent place photos

- **WHEN** the plan stage uses decorative imagery or gradients
- **THEN** the UI does not claim those visuals are photographs of a specific resolved destination unless a credited media contract already supplies that image

#### Scenario: Readiness next-action stays inside the stage

- **WHEN** `?destination=` is present and readiness loads
- **THEN** Prepare or Generate next-action remains inside the stage panel and Generate still navigates without posting planner generate

### Requirement: Shared polish keeps travel tokens without a new design kit

Home, Generate, trip list, and trip detail MUST continue to share the existing travel token system (light-first, display heading font, soft elevation) and MAY refine spacing, hierarchy, and short motion classes. The system MUST NOT add a second design-system package, Instagram-clone kit, AI chat SDK, or map product other than the existing MapLibre path. Product chrome MUST remain trip-first: Generate MUST stay a PlanRequest compose surface, not a free-form chat client.

#### Scenario: Surfaces still share product chrome

- **WHEN** a visitor moves from `/` to `/generate` to `/trips/{id}`
- **THEN** those surfaces still use the shared product visual system and pages still mount feature barrels only

#### Scenario: No chat product under polish

- **WHEN** a visitor opens `/generate` after this polish
- **THEN** compose remains a PlanRequest form and MUST NOT become a message-thread chat client
