## MODIFIED Requirements

### Requirement: Layouts work on a phone without hiding the trip

Product layouts MUST remain usable at a phone viewport (no required horizontal page scroll at 375 CSS pixels for primary content). On a narrow viewport, trip detail MUST keep the day list reachable if the map is collapsed, in a tab, or in a sheet, and MUST offer an Open map control that opens the trip map in a sheet or modal when geojson has features. Keyboard users MUST be able to reach primary Search, Generate, Explore, Trips, Login/Logout, compose submit controls, and the trip Open map control.

#### Scenario: Narrow trip detail stays list-first

- **WHEN** a visitor opens an owned trip on a viewport about 375 CSS pixels wide and the map is collapsed or in a secondary surface
- **THEN** the day list remains visible and usable without horizontal page scroll

#### Scenario: Narrow trip detail can open the map

- **WHEN** a visitor opens an accessible trip on a viewport about 375 CSS pixels wide and geojson has features
- **THEN** Open map is available and opens the trip map in a sheet or modal without hiding the day list behind a required inline map

#### Scenario: Primary nav is keyboard reachable

- **WHEN** a visitor tabs through the product header
- **THEN** brand, Search, Explore, Trips, and Login or Logout can receive focus
