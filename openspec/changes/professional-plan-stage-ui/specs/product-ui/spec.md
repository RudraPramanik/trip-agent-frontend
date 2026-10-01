## MODIFIED Requirements

### Requirement: Product chrome covers the trip-planning surfaces

The system MUST apply a shared **professional travel** visual system (brand tokens, typography lockup, elevation, short motion) to Home (`/`), Generate (`/generate`), trip list (`/trips`), and trip detail (`/trips/{id}`). Those routes MUST remain reachable without a required-auth wrapper except where the existing trip-list guest gate already applies. Pages MUST still mount feature barrels only and MUST NOT call the JSON gateway, `fetch`, or Query hooks directly. The system MUST NOT replace the trip-planning flow with a chat workspace shell. The visual system MUST read as a product-grade travel planner (calm hierarchy, brand-forward stage, restrained enterprise polish), not a stacked hobby demo of form cards.

#### Scenario: Guest sees product home

- **WHEN** a guest opens `/`
- **THEN** destination search is presented inside the professional plan stage and is usable without login

#### Scenario: Pages still do not own fetch

- **WHEN** home, generate, trip list, or trip detail renders feature UI
- **THEN** the page module does not call the JSON gateway, `fetch`, or Query hooks directly

#### Scenario: Planner is not a chat product

- **WHEN** a visitor opens `/generate`
- **THEN** compose remains a PlanRequest form (prompt plus optional days and stay) and MUST NOT become a free-form chat client that invents messages or endpoints

### Requirement: Home search and readiness stay contract-true under the new layout

Home MUST still debounce destination resolve, require at least two characters before requesting `GET /api/v1/destinations/resolve`, present destination, hub, or ambiguous candidates from `DestinationResolveOut` until one is selected, and write `?destination=` on select without requiring a map pin. After a home selection, the search field MUST become a selected-place chip and the other options MUST leave the document. Readiness MUST be fetched only when that query is present, and the home surface MUST present it as a quiet place-count gate: **Get places for this trip** when the catalog is below 10 places, and **Generate trip** when it has at least 10, including a sparse tier. The surface MUST NOT show tier, score, enriched percent, indexed percent, or a tier warning. **Generate trip** MUST navigate to `/generate?destination=` without posting planner generate. Empty resolve, 404 destination, 429, network or 5xx, and a get-places wait that ends still short MUST remain empty or error-plus-retry UI with no invented destinations or readiness metrics. Home MUST present this intake inside the full-bleed plan stage (not only a narrow stacked marketing card).

#### Scenario: Resolve still hits the live contract

- **WHEN** a guest types a query of at least two characters on home and has not selected a place
- **THEN** after debounce the system requests `GET /api/v1/destinations/resolve?q=` with credentials and shows only returned destination, hub, or candidate rows, or the empty state

#### Scenario: Selected home search is a chip

- **WHEN** the visitor selects one returned place on home
- **THEN** the search field shows that place as a chip with a clear control, and the other resolve options are not in the document

#### Scenario: Generate from home still does not stream

- **WHEN** the visitor activates **Generate trip** on a selected destination that has at least 10 places
- **THEN** the app navigates to `/generate?destination=` and the network has no `POST /api/v1/planner/generate` from that click

#### Scenario: Home is a plan stage

- **WHEN** a guest opens `/`
- **THEN** the first viewport presents a full-bleed plan stage with brand presence and the destination search as the primary control

### Requirement: Layouts work on a phone without hiding the trip

Product layouts MUST remain usable at a phone viewport (no required horizontal page scroll at 375 CSS pixels for primary content). On a narrow viewport, trip detail MUST keep the day list reachable if the map is collapsed, in a tab, or in a sheet. The plan stage and compose brief MUST remain usable without horizontal page scroll. Keyboard users MUST be able to reach primary Search, Generate, Explore, Trips, Login/Logout, and compose submit controls.

#### Scenario: Narrow trip detail stays list-first

- **WHEN** a visitor opens an owned trip on a viewport about 375 CSS pixels wide and the map is collapsed or in a secondary surface
- **THEN** the day list remains visible and usable without horizontal page scroll

#### Scenario: Primary nav is keyboard reachable

- **WHEN** a visitor tabs through the product header
- **THEN** brand, Search, Explore, Trips, and Login or Logout can receive focus

#### Scenario: Narrow plan stage stays usable

- **WHEN** a guest opens `/` on a viewport about 375 CSS pixels wide
- **THEN** brand, destination search, and the next-action control remain usable without horizontal page scroll

## REMOVED Requirements

### Requirement: Compose keeps every PlanRequest field

**Reason**: Visitors no longer supply base latitude or base longitude, and the destination id is not shown. Compose is restyled as a continuation brief of the plan stage while keeping the same PlanRequest wire shape.
**Migration**: Use "Compose is a continuation brief that submits PlanRequest without coordinate controls".

## ADDED Requirements

### Requirement: Compose is a continuation brief that submits PlanRequest without coordinate controls

The generate compose surface MUST still submit generated `PlanRequest` fields only: required `destination_id` and `raw_input`, optional `days`, `base_lat`, `base_lng`, and `accommodation_label`. The form MUST NOT show the destination id. The form MUST NOT offer base latitude or base longitude controls, and those two fields MUST be submitted unset. Days and stay remain optional visitor fields. When a display-only place label is present, compose MUST show that label. When it is absent, compose MUST NOT show the destination id in its place. Compose MUST present as a continuation of the plan stage (destination context, large trip prompt, primary generate action), not as a disconnected developer utility card. Missing destination MUST still show pick-a-destination copy with a path back to home. Streaming, cancel/abort, 409 `destination_not_ready`, clarification as a fresh POST, and `itinerary_done` navigation MUST keep the existing planner contracts.

#### Scenario: Coordinates are not collected

- **WHEN** a visitor opens compose with a destination
- **THEN** there is no base latitude or base longitude control, and generate submits those fields unset

#### Scenario: Destination id stays off the compose surface

- **WHEN** a visitor opens compose with a destination id
- **THEN** the destination id is not visible, and a place label is shown only when a display-only label was carried with the selection

#### Scenario: Empty raw input still does not POST

- **WHEN** the visitor submits compose with empty or whitespace-only `raw_input`
- **THEN** a visible field error is shown and the network has no `POST /api/v1/planner/generate`

#### Scenario: Compose reads as a brief

- **WHEN** a visitor opens `/generate` with a destination and an optional place label
- **THEN** the surface shows destination context and a large trip-description prompt as the primary focus, without a destination UUID

### Requirement: Trip surfaces inherit the professional visual system

Trip list and trip detail MUST use the same professional travel visual system as Plan and Compose (tokens, typography, elevation). Trip list cards MUST still use only fields present on `TripOut` and MUST NOT invent destination names or cover photos. Trip detail MUST keep map list-first rules and distinct 403 copy. The system MUST NOT invent trip titles from missing API fields.

#### Scenario: List cards stay honest under the new skin

- **WHEN** an authenticated viewer opens `/trips` and the API returns items
- **THEN** each card uses data present on those `TripOut` objects and does not display a fabricated destination name

#### Scenario: Detail brand matches intake

- **WHEN** a visitor opens an accessible `/trips/{id}`
- **THEN** the itinerary layout uses the shared professional visual system while days and stops still come from `TripOut`
