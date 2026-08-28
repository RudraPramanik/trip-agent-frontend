## ADDED Requirements

### Requirement: Trip route lines are visually distinct on the basemap
When GeoJSON includes LineString features, the trip map MUST render day routes with enough contrast to remain readable on a street-style basemap (e.g. MapTiler streets). The system MUST use a route stroke that does not rely on thin blue-on-blue alone. The system SHOULD draw a lighter casing (halo) under the route line and a thicker primary stroke so the itinerary path is distinguishable from basemap roads. Point stop markers MUST remain visible above the route. Missing LineStrings MUST still render Points only; the system MUST NOT invent coordinates or synthesize LineStrings.

#### Scenario: LineStrings readable on street basemap
- **WHEN** trip GeoJSON includes LineString features and a street-style map style is in use
- **THEN** the map shows a route overlay that is visually distinct from ordinary basemap road coloring (wider and/or contrasting stroke, with casing when implemented)

#### Scenario: Points stay on top
- **WHEN** both Point and LineString features are present
- **THEN** stop markers remain visible above the route lines

#### Scenario: No LineStrings still points-only
- **WHEN** GeoJSON has Point features and no LineStrings
- **THEN** the map shows markers only and does not invent crow-flies between stops
