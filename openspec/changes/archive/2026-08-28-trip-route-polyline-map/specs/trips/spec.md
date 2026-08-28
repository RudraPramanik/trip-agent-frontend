## ADDED Requirements

### Requirement: Route lines stay server-sourced when the API emits LineStrings
The trip map MUST continue to render `LineString` features from `GET /api/v1/trips/{trip_id}/geojson` as day routes and MUST NOT invent `[lng, lat]` or synthesize LineStrings from stop Point coordinates when polylines are missing. Frontend docs (`docs/app/system.md` at minimum) MUST name the sibling backend OpenSpec change `hybrid-routing-trip-polylines` as the source of road geometry and MUST note that existing trips may remain Point-only until regenerate or owner day reoptimize after that backend ships.

#### Scenario: LineStrings from GeoJSON are painted
- **WHEN** trip GET succeeded and geojson includes one or more LineString features
- **THEN** the map shows a visible route line overlay in addition to Point markers

#### Scenario: Missing lines still never invent routes
- **WHEN** geojson has Point features and no LineStrings
- **THEN** the system renders points only and does not draw client-invented crow-flies between stops

#### Scenario: Docs point at sibling BE change
- **WHEN** an agent reads FE trip/map system docs after this change
- **THEN** those docs reference `hybrid-routing-trip-polylines` (guideagent) and do not instruct inventing GeoJSON on the client
