## ADDED Requirements

### Requirement: A stored anchor is labeled apart from the route start

When `GET /api/v1/trips/{id}` returns `discovery_anchor` and `search_area`, the trip page MUST show the anchor's canonical name and MUST show the route start from `preferences.base_lat` and `preferences.base_lng` when those numbers exist, otherwise the destination center, as a separate fact. The page MUST NOT draw the search area on the map and MUST NOT invent coordinates for it. When those two keys are absent, the trip page MUST look as it does today.

#### Scenario: A located trip names both facts

- **WHEN** the trip payload includes a discovery anchor whose coordinates differ from the preference base
- **THEN** the page shows the anchor name and a separate route-start label, and the map is unchanged aside from the existing route

#### Scenario: A legacy trip page does not grow

- **WHEN** the trip payload has no `discovery_anchor` key and no `search_area` key
- **THEN** the page does not show an anchor line or a search-area line
