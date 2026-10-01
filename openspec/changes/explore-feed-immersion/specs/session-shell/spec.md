## ADDED Requirements

### Requirement: Narrow viewports expose bottom Plan / Explore / Trips nav

On a narrow (phone-class) viewport, the product shell MUST provide a persistent bottom navigation control for Plan (home), Explore, and Trips using the same destinations as the header links (`/`, `/explore`, `/trips`). Bottom nav items MUST remain visible and enabled for guests. The bottom nav MUST NOT render destination typeahead, MUST NOT call destinations or places HTTP, and MUST NOT import destinations, places, planner, or trips HTTP modules. Activating Explore MUST navigate to `/explore`; activating Plan MUST navigate to home (Search fragment optional); activating Trips MUST navigate to `/trips` without the shell requesting `GET /api/v1/trips`. Wider viewports MAY omit the bottom nav when the header already exposes those destinations.

#### Scenario: Guest bottom nav on phone

- **WHEN** a guest loads the app on a viewport about 375 CSS pixels wide
- **THEN** bottom navigation shows enabled Plan, Explore, and Trips controls

#### Scenario: Bottom Explore does not fetch places

- **WHEN** a guest activates Explore from the bottom nav
- **THEN** the app navigates to `/explore` and that activation alone does not request `/api/v1/destinations/search` or `/api/v1/places`

#### Scenario: Bottom Trips stays a link

- **WHEN** a guest activates Trips from the bottom nav
- **THEN** the app navigates to `/trips` and the shell does not request `GET /api/v1/trips` itself
